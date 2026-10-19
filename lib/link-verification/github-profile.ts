/**
 * Parse and canonicalize personal GitHub profile URLs.
 * Rejects orgs/repos/special pages by path shape; the API check still requires
 * `type === "User"` so an org slug that looks like a profile is not verified.
 */

const RESERVED_GITHUB_USERNAMES = new Set(
  [
    "settings",
    "notifications",
    "marketplace",
    "explore",
    "topics",
    "collections",
    "events",
    "sponsors",
    "organizations",
    "orgs",
    "login",
    "join",
    "signup",
    "features",
    "pricing",
    "about",
    "security",
    "customer-stories",
    "team",
    "enterprise",
    "readme",
    "pulls",
    "issues",
    "codespaces",
    "copilot",
    "discussions",
    "new",
    "search",
    "ghost",
    "account",
    "sites",
    "dashboard",
    "apps",
    "github-copilot",
    "marketplace",
    "watch",
    "stars",
    "trending",
  ].map((name) => name.toLowerCase())
);

export type ParsedGithubProfile = {
  login: string;
  /** Canonical https://github.com/{login} (login lowercased for storage keys). */
  canonicalUrl: string;
  /** Display-oriented profile URL preserving GitHub's usual casing of the login. */
  profileUrl: string;
};

export function parseGithubProfileUrl(url: string): ParsedGithubProfile | null {
  let parsed: URL;
  try {
    parsed = new URL(url.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  if (host !== "github.com") return null;

  const segments = parsed.pathname
    .split("/")
    .map((part) => part.trim())
    .filter(Boolean);
  if (segments.length !== 1) return null;

  const login = segments[0];
  if (!/^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/.test(login)) {
    return null;
  }
  if (RESERVED_GITHUB_USERNAMES.has(login.toLowerCase())) return null;

  const lower = login.toLowerCase();
  return {
    login: lower,
    canonicalUrl: `https://github.com/${lower}`,
    profileUrl: `https://github.com/${login}`,
  };
}

export function isVerifiableGithubProfileUrl(url: string): boolean {
  return parseGithubProfileUrl(url) !== null;
}

/** Normalize any stored/linked GitHub profile URL for verification lookups. */
export function canonicalGithubProfileUrl(url: string): string | null {
  return parseGithubProfileUrl(url)?.canonicalUrl ?? null;
}
