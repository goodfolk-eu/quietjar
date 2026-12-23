/**
 * Moves every creator off their Express account on the day QuietJar switches
 * to the 0% platform fee. Express accounts make the platform pay Stripe's fees
 * and that cannot be changed on an existing account, so each creator sets up
 * a new account with its own Stripe Dashboard from the payout page.
 *
 * The old account is put on daily payouts first, so whatever is left on it
 * reaches the creator's bank without them having to come back for it. Only
 * then is the connection removed. A failure leaves that connection in place,
 * so a re-run picks up where this one stopped.
 *
 * Only Express accounts are touched, so a creator who already set up their
 * new account is left alone however often this runs. An account with running
 * monthly donations is skipped and reported: disconnecting it would leave
 * supporters paying an account QuietJar no longer tracks. A connection whose
 * account Stripe no longer has is simply removed.
 *
 * Usage: bun switch-fee-model.ts [--dry-run]
 */
import { legacyAccountState, setDailyPayouts, stripeConfigFromEnv } from "./src/stripe/client";
import { deleteConnection, listConnectionOwners } from "./src/stripe/store";

const dryRun = process.argv.includes("--dry-run");

const config = stripeConfigFromEnv();
if (!config) {
  console.error("STRIPE_SECRET_KEY is not set. Add it to .env in the backend folder.");
  process.exit(1);
}

const owners = await listConnectionOwners();

let switched = 0;
let failed = 0;
for (const owner of owners) {
  const label = `${owner.accountId} (${owner.email})`;
  try {
    const state = await legacyAccountState(config, owner.accountId);
    if (state === null) {
      if (!dryRun) await deleteConnection(owner.userId);
      console.log(`${dryRun ? "Would remove" : "Removed"} ${label}: Stripe no longer has it`);
      continue;
    }
    if (!state.express) {
      console.log(`Skipped ${label}: already a new account`);
      continue;
    }
    if (state.runningSubscriptions > 0) {
      failed += 1;
      console.error(`Skipped ${label}: ${state.runningSubscriptions} running monthly donations`);
      continue;
    }
    if (!dryRun) {
      await setDailyPayouts(config, owner.accountId);
      await deleteConnection(owner.userId);
    }
    switched += 1;
    console.log(`${dryRun ? "Would switch" : "Switched"} ${label}`);
  } catch (err) {
    failed += 1;
    console.error(`Could not switch ${label}:`, err);
  }
}
console.log(`Done: ${switched} ${dryRun ? "to switch" : "switched"}, ${failed} need attention.`);
process.exit(failed > 0 ? 1 : 0);
