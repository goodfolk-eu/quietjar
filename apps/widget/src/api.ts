export interface SessionRequest {
  api: string;
  site: string;
  amount: number;
  returnUrl: string;
  /** Goal the donation should count toward; empty when none is configured. */
  goal: string;
  /** Charge the same amount every month until the supporter cancels. */
  monthly: boolean;
  /** The site's own reference for the supporter; empty when it gave none. */
  ref: string;
}

export interface SessionResponse {
  sessionId: string;
  clientSecret: string;
  publishableKey: string;
  account: string;
  currency: string;
}

export interface DonationStatus {
  paid: boolean;
  /** A monthly donation, so the thank you can say so after a redirect too. */
  monthly: boolean;
}

export interface MinimumAmount {
  /** Major units. */
  minimum: number;
  currency: string;
}

export class ApiError extends Error {
  constructor(
    readonly code: string,
    /** Set when the amount was refused for being under the site's minimum. */
    readonly minimum?: MinimumAmount,
  ) {
    super(code);
    this.name = "ApiError";
  }
}

async function apiError(response: Response): Promise<ApiError> {
  const fallback = `http_${response.status}`;
  try {
    const body = (await response.json()) as { error?: string } & Partial<MinimumAmount>;
    const { minimum, currency } = body;
    return new ApiError(
      body.error ?? fallback,
      typeof minimum === "number" && typeof currency === "string"
        ? { minimum, currency }
        : undefined,
    );
  } catch {
    return new ApiError(fallback);
  }
}

export async function createSession(input: SessionRequest): Promise<SessionResponse> {
  const response = await fetch(`${input.api}/api/pay/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      site: input.site,
      amount: input.amount,
      returnUrl: input.returnUrl,
      ...(input.goal === "" ? {} : { goal: input.goal }),
      ...(input.monthly ? { monthly: true } : {}),
      ...(input.ref === "" ? {} : { ref: input.ref }),
    }),
  });
  if (!response.ok) throw await apiError(response);
  return (await response.json()) as SessionResponse;
}

export async function fetchStatus(
  api: string,
  sessionId: string,
  site?: string,
): Promise<DonationStatus> {
  const params = new URLSearchParams({ session: sessionId });
  if (site) params.set("site", site);
  const response = await fetch(`${api}/api/pay/status?${params.toString()}`);
  if (!response.ok) throw await apiError(response);
  const body = (await response.json()) as { status?: string; monthly?: boolean };
  return { paid: body.status === "paid", monthly: body.monthly === true };
}

export interface DonationDetailsRequest {
  api: string;
  sessionId: string;
  name: string;
  message: string;
}

/**
 * Sends the optional name and message from the thank-you step. Never throws:
 * a false return means the supporter can try again, and the donation itself
 * is unaffected either way.
 */
export async function saveDonationDetails(input: DonationDetailsRequest): Promise<boolean> {
  try {
    const response = await fetch(`${input.api}/api/pay/details`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        session: input.sessionId,
        ...(input.name === "" ? {} : { name: input.name }),
        ...(input.message === "" ? {} : { message: input.message }),
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}
