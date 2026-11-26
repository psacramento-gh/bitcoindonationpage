export const APP_NAME = "Bitcoin Donation Page";
export const EXAMPLE_PAGE_SLUG = "psacramento";
export const GITHUB_REPO_URL = "https://github.com/psacramento-gh/bitcoindonationpage";

export const TITLE_MAX = 80;
export const INTRO_MAX = 500;
export const LINK_LABEL_MAX = 40;
export const LINKS_MAX = 10;
export const SLUG_MIN = 3;
export const SLUG_MAX = 48;

export const SESSION_TTL_DAYS = 30;
export const SESSION_TTL_MS = SESSION_TTL_DAYS * 24 * 60 * 60 * 1000;
export const SESSION_COOKIE = "bdp_session";

export const ADMIN_SESSION_TTL_DAYS = 7;
export const ADMIN_SESSION_TTL_MS = ADMIN_SESSION_TTL_DAYS * 24 * 60 * 60 * 1000;
export const ADMIN_SESSION_COOKIE = "bdp_admin_session";

/** First-path segments that must not be issued as publicCode values. */
export const RESERVED_PATH_SEGMENTS = [
  "visit",
  "create",
  "manage",
  "api",
  "embed",
  "privacy",
  "terms",
  "about",
  "admin",
  "login",
  "logout",
  "report",
  "robots.txt",
  "sitemap.xml",
  "favicon.ico",
] as const;

export const PUBLIC_CODE_LENGTH = 6;

export const PRIVACY_DISCLAIMER =
  "These payment methods can improve payment privacy compared with repeatedly publishing a traditional Bitcoin address, but they do not make you anonymous.";

export const PAYMENT_INFO_DISCLAIMER =
  "The page creator is responsible for keeping the payment information up to date. If you are unsure, consider confirming the details with them before sending a payment.";

export const PLATFORM_PAYMENT_DISCLAIMER = `${APP_NAME} does not process, track, or confirm payments.`;

export function envInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const RATE_LIMITS = {
  create: {
    max: () => envInt("RATE_LIMIT_CREATE_MAX", 5),
    windowSeconds: () => envInt("RATE_LIMIT_CREATE_WINDOW_SECONDS", 3600),
  },
  visit: {
    max: () => envInt("RATE_LIMIT_VISIT_MAX", 20),
    windowSeconds: () => envInt("RATE_LIMIT_VISIT_WINDOW_SECONDS", 900),
  },
  mutate: {
    max: () => envInt("RATE_LIMIT_MUTATE_MAX", 30),
    windowSeconds: () => envInt("RATE_LIMIT_MUTATE_WINDOW_SECONDS", 900),
  },
  bip353: {
    max: () => envInt("RATE_LIMIT_BIP353_MAX", 30),
    windowSeconds: () => envInt("RATE_LIMIT_BIP353_WINDOW_SECONDS", 900),
  },
  paynym: {
    max: () => envInt("RATE_LIMIT_PAYNYM_MAX", 30),
    windowSeconds: () => envInt("RATE_LIMIT_PAYNYM_WINDOW_SECONDS", 900),
  },
  admin: {
    // Production default: 10 attempts per 15 minutes.
    // A Preview deployment may set a shorter window for manual testing.
    // That override lives in the Preview environment only and does not change these defaults.
    max: () => envInt("RATE_LIMIT_ADMIN_MAX", 10),
    windowSeconds: () => envInt("RATE_LIMIT_ADMIN_WINDOW_SECONDS", 900),
  },
  verify: {
    max: () => envInt("RATE_LIMIT_VERIFY_MAX", 20),
    windowSeconds: () => envInt("RATE_LIMIT_VERIFY_WINDOW_SECONDS", 900),
  },
  report: {
    max: () => envInt("RATE_LIMIT_REPORT_MAX", 5),
    windowSeconds: () => envInt("RATE_LIMIT_REPORT_WINDOW_SECONDS", 3600),
  },
} as const;

/** How long a verified link badge may stand before a background re-check. */
export const LINK_VERIFICATION_RECHECK_MS = 24 * 60 * 60 * 1000;
