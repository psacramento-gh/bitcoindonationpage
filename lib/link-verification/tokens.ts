import { bytesToBase64Url } from "@/lib/crypto";

/** Public gist filename creators should use for GitHub link proofs. */
export const GITHUB_PROOF_GIST_FILENAME = "bitcoindonationpage-proof";

const TOKEN_PREFIX = "bdp-verify=";

/**
 * Unguessable proof token unique to a page + link. Format matches the issue
 * sketch: `bdp-verify=<publicCode>-<random>`.
 */
export function generateLinkProofToken(publicCode: string): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return `${TOKEN_PREFIX}${publicCode.toLowerCase()}-${bytesToBase64Url(bytes)}`;
}

export function proofTokenLooksValid(token: string): boolean {
  return (
    token.startsWith(TOKEN_PREFIX) &&
    token.length >= TOKEN_PREFIX.length + 8 &&
    token.length <= 120
  );
}

/** True when `haystack` contains the full proof token as a contiguous substring. */
export function haystackContainsProofToken(
  haystack: string | null | undefined,
  token: string
): boolean {
  if (!haystack || !token) return false;
  return haystack.includes(token);
}
