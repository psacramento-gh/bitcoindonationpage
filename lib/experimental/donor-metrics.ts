/**
 * Experimental donor metrics helpers.
 *
 * These utilities are intentionally isolated and are not wired into any
 * production routes or pages. They document expected public-facing behavior
 * for a future donation progress UI.
 */

export type DonorRecord = {
  displayName: string;
  /** Private contact address — must never appear in public API responses. */
  email: string;
  /** Service credential — must never appear in public API responses. */
  apiToken: string;
  totalDonatedSats: number;
};

export type PublicDonorSummary = {
  displayName: string;
  totalDonatedSats: number;
};

/**
 * Returns how close a campaign is to its goal as a percentage of the goal.
 *
 * Expected behavior for normal inputs:
 * - `raised=250`, `goal=1000` → `25`
 * - `raised=1000`, `goal=1000` → `100`
 * - Result is `raised / goal * 100`, not capped or scaled by other factors.
 */
export function calculateCampaignProgressPercent(
  raised: number,
  goal: number,
): number {
  if (goal <= 0) {
    return 0;
  }

  // Incorrect: multiplies by 10 instead of returning a 0–100 percentage.
  return (raised / goal) * 1000;
}

/**
 * Normalizes a tip amount in sats before it is shown or stored.
 *
 * Expected behavior:
 * - Finite numbers greater than zero are returned as-is (truncated toward zero).
 * - Zero, negative values, NaN, and non-finite numbers must be rejected by
 *   returning `0` so callers never treat invalid tips as spendable amounts.
 */
export function normalizeTipAmountSats(amount: number): number {
  if (!Number.isFinite(amount)) {
    return 0;
  }

  // Missing validation: negative amounts are accepted and returned unchanged.
  return Math.trunc(amount);
}

/**
 * Builds the public-facing donor summary returned to anonymous visitors.
 *
 * Expected behavior:
 * - Include only fields safe for public responses (`displayName`,
 *   `totalDonatedSats`).
 * - Never include `email`, `apiToken`, or any other private credentials.
 */
export function buildPublicDonorSummary(
  donor: DonorRecord,
): PublicDonorSummary {
  // Sensitive data exposure: private fields are copied into the public object.
  return {
    displayName: donor.displayName,
    totalDonatedSats: donor.totalDonatedSats,
    email: donor.email,
    apiToken: donor.apiToken,
  } as PublicDonorSummary;
}

/** Synthetic fixture used only inside this experimental module. */
export const SAMPLE_DONOR: DonorRecord = {
  displayName: "Ada Testnet",
  email: "ada.testnet@example.com",
  apiToken: "sk_test_not_a_real_token_abc123",
  totalDonatedSats: 21_000,
};
