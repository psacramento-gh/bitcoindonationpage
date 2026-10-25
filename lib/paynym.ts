/** Public PayNym directory (Ashigaru). Avatar URLs and API share this host. */
export const DEFAULT_PAYNYM_API_BASE = "https://paynym.rs";
const MAX_PAYNYM_LENGTH = 64;

export type PaynymCodeEntry = {
  code?: unknown;
  segwit?: unknown;
};

export type PaynymDirectoryResponse = {
  codes?: unknown;
  nym?: unknown;
  nymId?: unknown;
};

export type PaynymResolveSuccess = {
  ok: true;
  paynym: string;
  paymentCode: string;
};

export type PaynymResolveFailure = {
  ok: false;
  error: string;
  reason: "invalid" | "not_found" | "unavailable";
};

export type PaynymResolveResult = PaynymResolveSuccess | PaynymResolveFailure;

export type PaynymFetch = (
  input: string,
  init?: RequestInit
) => Promise<Response>;

function fail(
  error: string,
  reason: PaynymResolveFailure["reason"]
): PaynymResolveFailure {
  return { ok: false, error, reason };
}

function trimBaseUrl(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  return trimmed.replace(/\/$/, "");
}

/**
 * Directory host for browser-visible assets (avatars) and CSP `img-src`.
 * Must use `NEXT_PUBLIC_*` so client bundles and the document CSP agree.
 */
export function paynymDirectoryBaseUrl(): string {
  return (
    trimBaseUrl(process.env.NEXT_PUBLIC_PAYNYM_API_BASE_URL) ??
    DEFAULT_PAYNYM_API_BASE
  );
}

/**
 * Directory host for server-side PayNym lookup.
 * Prefers the public base so resolve and avatars stay on the same mirror.
 */
export function paynymApiBaseUrl(): string {
  return (
    trimBaseUrl(process.env.NEXT_PUBLIC_PAYNYM_API_BASE_URL) ??
    trimBaseUrl(process.env.PAYNYM_API_BASE_URL) ??
    DEFAULT_PAYNYM_API_BASE
  );
}

/**
 * Directory avatar for a BIP47 payment code (same URL Sparrow/Ashigaru use).
 * Avatars are generated from the payment code, not the PayNym label.
 */
export function paynymAvatarUrl(
  paymentCode: string,
  baseUrl: string = paynymDirectoryBaseUrl()
): string | null {
  const code = paymentCode.trim();
  if (!code) return null;
  const base = trimBaseUrl(baseUrl) || DEFAULT_PAYNYM_API_BASE;
  return `${base}/${encodeURIComponent(code)}/avatar`;
}

/**
 * Public directory profile for a PayNym (`+name`) or BIP47 payment code.
 * Keeps `+` unencoded so URLs match the directory's human-readable form
 * (e.g. `https://paynym.rs/+example123`).
 */
export function paynymProfileUrl(
  identifier: string,
  baseUrl: string = paynymDirectoryBaseUrl()
): string | null {
  const id = identifier.trim();
  if (!id) return null;
  const base = trimBaseUrl(baseUrl) || DEFAULT_PAYNYM_API_BASE;
  return `${base}/${encodeURIComponent(id).replace(/%2B/gi, "+")}`;
}

export type PaynymDirectoryAvatar = {
  src: string;
  href: string;
  alt: string;
};

/**
 * Avatar + profile link for a BIP47 payment card.
 *
 * Only when a PayNym (`+name`) is present. The directory still serves a
 * deterministic avatar for any payment code, but the profile page errors when
 * no nym is registered — so payment-code-only cards must not show either.
 */
export function paynymDirectoryAvatar(
  options: {
    paynym: string | null | undefined;
    paymentCode: string;
  },
  baseUrl: string = paynymDirectoryBaseUrl()
): PaynymDirectoryAvatar | null {
  const paynym = options.paynym?.trim();
  if (!paynym || !paynym.startsWith("+")) return null;
  const paymentCode = options.paymentCode.trim();
  if (!paymentCode) return null;
  const src = paynymAvatarUrl(paymentCode, baseUrl);
  const href = paynymProfileUrl(paynym, baseUrl);
  if (!src || !href) return null;
  return {
    src,
    href,
    alt: `PayNym avatar for ${paynym}`,
  };
}

/**
 * Lightweight local PayNym checks. Existence is determined by directory lookup.
 */
export function parsePaynym(
  value: string
): { ok: true; paynym: string } | { ok: false; error: string } {
  const trimmed = value.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: "Enter a PayNym, such as +example123.",
    };
  }
  if (/\s/.test(trimmed) || /[\u0000-\u001f\u007f]/.test(trimmed)) {
    return {
      ok: false,
      error:
        "This does not look like a PayNym. Use a value like +example123 with no spaces.",
    };
  }
  if (!trimmed.startsWith("+")) {
    return {
      ok: false,
      error: "PayNyms start with +. Enter a value like +example123.",
    };
  }
  if (trimmed.length < 2) {
    return {
      ok: false,
      error: "Enter a PayNym, such as +example123.",
    };
  }
  if (trimmed.length > MAX_PAYNYM_LENGTH) {
    return {
      ok: false,
      error: `Keep the PayNym to ${MAX_PAYNYM_LENGTH} characters or fewer.`,
    };
  }
  return { ok: true, paynym: trimmed };
}

export function normalizePaynym(value: string): string {
  const parsed = parsePaynym(value);
  return parsed.ok ? parsed.paynym : value.trim();
}

/**
 * Sparrow-aligned selection: prefer a non-segwit code, else the first entry.
 * Every candidate must pass `isValidPaymentCode`. Encapsulates directory
 * `segwit` semantics so callers do not depend on response shape details.
 */
export function selectCanonicalPaynymPaymentCode(
  response: PaynymDirectoryResponse,
  isValidPaymentCode: (code: string) => boolean
): string | null {
  if (!Array.isArray(response.codes)) return null;

  const entries: { code: string; segwit: boolean }[] = [];
  for (const item of response.codes) {
    if (!item || typeof item !== "object") continue;
    const entry = item as PaynymCodeEntry;
    if (typeof entry.code !== "string") continue;
    const code = entry.code.trim();
    if (!code || !isValidPaymentCode(code)) continue;
    entries.push({ code, segwit: entry.segwit === true });
  }

  if (entries.length === 0) return null;
  const nonSegwit = entries.find((entry) => !entry.segwit);
  return (nonSegwit ?? entries[0]).code;
}

export async function resolvePaynym(
  value: string,
  options: {
    fetchImpl?: PaynymFetch;
    isValidPaymentCode: (code: string) => boolean;
  }
): Promise<PaynymResolveResult> {
  const parsed = parsePaynym(value);
  if (!parsed.ok) return fail(parsed.error, "invalid");

  const fetchImpl = options.fetchImpl ?? fetch;
  const url = `${paynymApiBaseUrl()}/api/v1/nym`;

  let response: Response;
  try {
    response = await fetchImpl(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ nym: parsed.paynym }),
      cache: "no-store",
    });
  } catch {
    return fail(
      "PayNym lookup is temporarily unavailable. You can still paste the BIP47 payment code directly.",
      "unavailable"
    );
  }

  if (response.status === 404) {
    return fail(
      "We couldn't find this PayNym. Check the name or paste the BIP47 payment code instead.",
      "not_found"
    );
  }

  if (!response.ok) {
    // Some directories return 400 for unknown nyms.
    if (response.status >= 400 && response.status < 500) {
      return fail(
        "We couldn't find this PayNym. Check the name or paste the BIP47 payment code instead.",
        "not_found"
      );
    }
    return fail(
      "PayNym lookup is temporarily unavailable. You can still paste the BIP47 payment code directly.",
      "unavailable"
    );
  }

  let body: PaynymDirectoryResponse;
  try {
    body = (await response.json()) as PaynymDirectoryResponse;
  } catch {
    return fail(
      "PayNym lookup is temporarily unavailable. You can still paste the BIP47 payment code directly.",
      "unavailable"
    );
  }

  const paymentCode = selectCanonicalPaynymPaymentCode(
    body,
    options.isValidPaymentCode
  );
  if (!paymentCode) {
    return fail(
      "We couldn't find this PayNym. Check the name or paste the BIP47 payment code instead.",
      "not_found"
    );
  }

  return {
    ok: true,
    paynym: parsed.paynym,
    paymentCode,
  };
}
