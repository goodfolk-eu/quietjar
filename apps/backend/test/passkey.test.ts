import { beforeAll, describe, expect, test } from "bun:test";
import { createHash, generateKeyPairSync, randomBytes, sign } from "node:crypto";
import { sentEmails } from "./harness";

const FRONTEND = "https://quietjar.test";
const BACKEND = "https://api.quietjar.test";

/**
 * The harness replaces ../src/auth for every test file, so the real module is
 * loaded under its own query string. It reads its origins once at import, which
 * here are split over two hosts as in production.
 */
const previous = {
  PUBLIC_FRONTEND_URL: process.env.PUBLIC_FRONTEND_URL,
  PUBLIC_BACKEND_URL: process.env.PUBLIC_BACKEND_URL,
};
process.env.PUBLIC_FRONTEND_URL = FRONTEND;
process.env.PUBLIC_BACKEND_URL = BACKEND;
const realAuth = "../src/auth?passkey";
const { auth } = (await import(realAuth)) as typeof import("../src/auth");
for (const [key, value] of Object.entries(previous)) {
  if (value === undefined) delete process.env[key];
  else process.env[key] = value;
}

type Json = Record<string, unknown>;

/** Keeps cookies between calls, as one browser would. */
class Browser {
  private readonly ip = `2001:db8::${randomBytes(2).toString("hex")}:${randomBytes(2).toString("hex")}`;
  readonly cookies = new Map<string, string>();

  async call(method: "GET" | "POST", path: string, body?: Json) {
    const response = await auth.handler(
      new Request(`${BACKEND}/api/auth${path}`, {
        method,
        headers: {
          origin: FRONTEND,
          "x-forwarded-for": this.ip,
          cookie: [...this.cookies].map(([name, value]) => `${name}=${value}`).join("; "),
          ...(body ? { "content-type": "application/json" } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      }),
    );
    for (const cookie of response.headers.getSetCookie()) {
      const [pair = ""] = cookie.split(";");
      const split = pair.indexOf("=");
      this.cookies.set(pair.slice(0, split), pair.slice(split + 1));
    }
    const text = await response.text();
    return { status: response.status, body: (text ? JSON.parse(text) : null) as Json };
  }

  async signInByEmail(email: string): Promise<void> {
    await this.call("POST", "/email-otp/send-verification-otp", { email, type: "sign-in" });
    const otp = sentEmails.findLast((mail) => mail.to === email)?.html.match(/>(\d{6})</)?.[1];
    const { status } = await this.call("POST", "/sign-in/email-otp", { email, otp });
    expect(status).toBe(200);
  }
}

const sha256 = (data: string | Buffer) => createHash("sha256").update(data).digest();

function cborBytes(data: Buffer): Buffer {
  return Buffer.concat([Buffer.from([0x59, data.length >> 8, data.length & 0xff]), data]);
}

/** A software authenticator that answers WebAuthn ceremonies with an ES256 key. */
class Authenticator {
  private readonly keys = generateKeyPairSync("ec", { namedCurve: "P-256" });
  private readonly id = randomBytes(16);
  private counter = 0;

  constructor(
    private readonly options: { rpID?: string; origin?: string; verifiesUser?: boolean } = {},
  ) {}

  private clientData(type: string, challenge: unknown): Buffer {
    return Buffer.from(
      JSON.stringify({ type, challenge, origin: this.options.origin ?? FRONTEND }),
    );
  }

  private authData(attested: Buffer = Buffer.alloc(0)): Buffer {
    const userVerified = this.options.verifiesUser === false ? 0 : 0x04;
    const counter = Buffer.alloc(4);
    counter.writeUInt32BE(++this.counter);
    const flags = 0x01 | userVerified | (attested.length > 0 ? 0x40 : 0);
    const rpIdHash = sha256(this.options.rpID ?? new URL(FRONTEND).hostname);
    return Buffer.concat([rpIdHash, Buffer.from([flags]), counter, attested]);
  }

  private credential(response: Json): Json {
    const id = this.id.toString("base64url");
    return { id, rawId: id, type: "public-key", clientExtensionResults: {}, response };
  }

  register(challenge: unknown): Json {
    const jwk = this.keys.publicKey.export({ format: "jwk" });
    const coseKey = Buffer.concat([
      Buffer.from([0xa5, 0x01, 0x02, 0x03, 0x26, 0x20, 0x01, 0x21, 0x58, 0x20]),
      Buffer.from(jwk.x ?? "", "base64url"),
      Buffer.from([0x22, 0x58, 0x20]),
      Buffer.from(jwk.y ?? "", "base64url"),
    ]);
    const onePassword = Buffer.from("bada5566a7aa401fbd9645619a55120d", "hex");
    const idLength = Buffer.from([0, this.id.length]);
    const authData = this.authData(Buffer.concat([onePassword, idLength, this.id, coseKey]));
    const attestation = Buffer.concat([
      Buffer.from([0xa3]),
      Buffer.from("\x63fmt\x64none\x67attStmt\xa0\x68authData", "latin1"),
      cborBytes(authData),
    ]);
    return this.credential({
      clientDataJSON: this.clientData("webauthn.create", challenge).toString("base64url"),
      attestationObject: attestation.toString("base64url"),
      transports: ["internal"],
    });
  }

  authenticate(challenge: unknown): Json {
    const clientData = this.clientData("webauthn.get", challenge);
    const authData = this.authData();
    const signature = sign(
      "sha256",
      Buffer.concat([authData, sha256(clientData)]),
      this.keys.privateKey,
    );
    return this.credential({
      clientDataJSON: clientData.toString("base64url"),
      authenticatorData: authData.toString("base64url"),
      signature: signature.toString("base64url"),
    });
  }
}

async function addPasskey(browser: Browser, authenticator: Authenticator) {
  const options = await browser.call("GET", "/passkey/generate-register-options");
  return browser.call("POST", "/passkey/verify-registration", {
    response: authenticator.register(options.body?.challenge),
  });
}

async function signInByPasskey(browser: Browser, authenticator: Authenticator) {
  const options = await browser.call("GET", "/passkey/generate-authenticate-options");
  return browser.call("POST", "/passkey/verify-authentication", {
    response: authenticator.authenticate(options.body.challenge),
  });
}

beforeAll(async () => {
  const context = (await auth.$context) as unknown as { runMigrations: () => Promise<void> };
  await context.runMigrations();
});

describe("passkeys", () => {
  test("sign in to the account they were added to, without an email", async () => {
    const authenticator = new Authenticator();
    const first = new Browser();
    await first.signInByEmail("jane@example.com");
    const added = await addPasskey(first, authenticator);
    expect(added.status).toBe(200);
    expect(added.body.name).toBe("1Password");

    const second = new Browser();
    const emailsBefore = sentEmails.length;
    expect((await signInByPasskey(second, authenticator)).status).toBe(200);

    const session = await second.call("GET", "/get-session");
    expect(session.body.user).toMatchObject({ email: "jane@example.com" });
    expect(second.cookies.get("qj_auth_marker")).toBe("1");
    expect(sentEmails.length).toBe(emailsBefore);
  });

  test("can opt in to the newsletter while signing in", async () => {
    const authenticator = new Authenticator();
    const browser = new Browser();
    await browser.signInByEmail("news@example.com");
    await addPasskey(browser, authenticator);

    const options = await browser.call("GET", "/passkey/generate-authenticate-options");
    await browser.call("POST", "/passkey/verify-authentication?newsletterOptIn=true", {
      response: authenticator.authenticate(options.body.challenge),
    });

    const session = await browser.call("GET", "/get-session?disableCookieCache=true");
    expect(session.body.user).toMatchObject({ newsletterOptIn: true });
  });

  test("cannot be added without a session", async () => {
    expect((await addPasskey(new Browser(), new Authenticator())).status).toBe(401);
  });

  test("stop working once removed", async () => {
    const authenticator = new Authenticator();
    const browser = new Browser();
    await browser.signInByEmail("removed@example.com");
    const { body } = await addPasskey(browser, authenticator);
    expect((await browser.call("POST", "/passkey/delete-passkey", { id: body.id })).status).toBe(200);

    const other = new Browser();
    expect((await signInByPasskey(other, authenticator)).status).toBe(401);
    expect(other.cookies.has("qj_auth_marker")).toBe(false);
  });

  test("cannot be removed by another account", async () => {
    const authenticator = new Authenticator();
    const owner = new Browser();
    await owner.signInByEmail("owner@example.com");
    const { body } = await addPasskey(owner, authenticator);

    const stranger = new Browser();
    await stranger.signInByEmail("stranger@example.com");
    await stranger.call("POST", "/passkey/delete-passkey", { id: body.id });

    expect((await signInByPasskey(new Browser(), authenticator)).status).toBe(200);
  });

  test.each([
    ["made for the API host", { rpID: "api.quietjar.test" }],
    ["used on another site", { origin: "https://evil.test" }],
    ["that skipped the biometric or PIN check", { verifiesUser: false }],
  ])("are refused when %s", async (_case, options) => {
    const browser = new Browser();
    await browser.signInByEmail("strict@example.com");
    expect((await addPasskey(browser, new Authenticator(options))).status).toBe(400);
  });
});

describe("passkey lookup", () => {
  const lookup = async (body: Json) => (await new Browser().call("POST", "/passkey/lookup", body)).body;

  test("finds an account with a passkey, however the email is typed", async () => {
    const browser = new Browser();
    await browser.signInByEmail("lookup@example.com");
    expect(await lookup({ email: "lookup@example.com" })).toEqual({ hasPasskey: false });

    await addPasskey(browser, new Authenticator());
    expect(await lookup({ email: " Lookup@Example.com " })).toEqual({ hasPasskey: true });
  });

  test("answers the same for an unknown email as for one without a passkey", async () => {
    expect(await lookup({ email: "nobody@example.com" })).toEqual({ hasPasskey: false });
    expect(await lookup({})).toEqual({ hasPasskey: false });
  });

  test("answers one address a minute per visitor", async () => {
    const visitor = new Browser();
    const first = await visitor.call("POST", "/passkey/lookup", { email: "a@example.com" });
    const second = await visitor.call("POST", "/passkey/lookup", { email: "b@example.com" });
    expect(first.status).toBe(200);
    expect(second.status).toBe(429);
    expect(second.body).not.toHaveProperty("hasPasskey");

    const other = await new Browser().call("POST", "/passkey/lookup", { email: "b@example.com" });
    expect(other.status).toBe(200);
  });
});

test("a wrong email code does not mark the browser as signed in", async () => {
  const browser = new Browser();
  const email = "wrong@example.com";
  await browser.call("POST", "/email-otp/send-verification-otp", { email, type: "sign-in" });
  const { status } = await browser.call("POST", "/sign-in/email-otp", { email, otp: "nope" });
  expect(status).toBe(400);
  expect(browser.cookies.has("qj_auth_marker")).toBe(false);
});
