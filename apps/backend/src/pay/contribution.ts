/**
 * The creator's contribution on a donation, in minor units. Rounded down, so a
 * rounding cent always stays with the creator.
 */
export function contributionAmount(amount: number, contribution: number): number {
  return Math.floor((amount * contribution) / 100);
}
