/**
 * Compare a candidate URL from a GitHub profile (website / social link)
 * against this donation page's public URL.
 */

function normalizeComparableUrl(raw: string): {
  host: string;
  pathname: string;
} | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  let pathname = parsed.pathname.replace(/\/+$/u, "") || "";
  try {
    pathname = decodeURIComponent(pathname);
  } catch {
    // keep encoded path
  }
  return { host, pathname: pathname.toLowerCase() };
}

/** True when `candidate` is the same public donation page as `expectedPageUrl`. */
export function urlsMatchDonationPage(
  candidate: string | null | undefined,
  expectedPageUrl: string
): boolean {
  if (!candidate) return false;
  const left = normalizeComparableUrl(candidate);
  const right = normalizeComparableUrl(expectedPageUrl);
  if (!left || !right) return false;
  if (left.host !== right.host) return false;
  return left.pathname === right.pathname;
}
