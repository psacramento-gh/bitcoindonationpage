import {
  PUBLIC_CODE_LENGTH,
  RESERVED_PATH_SEGMENTS,
  SLUG_MAX,
  SLUG_MIN,
} from "@/lib/constants";

const SLUG_PATTERN = new RegExp(
  `^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){${SLUG_MIN - 1},${SLUG_MAX - 1}}$`
);

const PUBLIC_CODE_ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";

export type SlugIssue = "too_short" | "too_long" | "invalid";

export function normalizeSlugInput(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * Second-path segments that cannot be used as page slugs because they are
 * claimed by static routes under `/{publicCode}/…` (e.g. legacy embed).
 */
const RESERVED_SLUGS = ["embed"] as const;

export function slugFormatError(slug: string): string | null {
  if (slug.length < SLUG_MIN) {
    return `Use ${SLUG_MIN}–${SLUG_MAX} lowercase letters, numbers, or hyphens.`;
  }
  if (slug.length > SLUG_MAX) {
    return `Use ${SLUG_MIN}–${SLUG_MAX} lowercase letters, numbers, or hyphens.`;
  }
  if (slug.startsWith("-") || slug.endsWith("-") || slug.includes("--")) {
    return "Slugs cannot start or end with a hyphen, or contain consecutive hyphens.";
  }
  if (!SLUG_PATTERN.test(slug)) {
    return "Use only lowercase letters, numbers, and hyphens.";
  }
  if ((RESERVED_SLUGS as readonly string[]).includes(slug.toLowerCase())) {
    return "That URL path is reserved. Choose a different slug.";
  }
  return null;
}

export function isReservedPathSegment(segment: string): boolean {
  const lower = segment.toLowerCase();
  return (RESERVED_PATH_SEGMENTS as readonly string[]).includes(lower);
}

/** @deprecated Prefer isReservedPathSegment — kept name for clarity at call sites. */
export function isReservedSlug(slug: string): boolean {
  return isReservedPathSegment(slug);
}

export function isValidSlugFormat(slug: string): boolean {
  return slugFormatError(slug) === null;
}

export function generatePublicCode(length = PUBLIC_CODE_LENGTH): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let code = "";
  for (let i = 0; i < length; i += 1) {
    code += PUBLIC_CODE_ALPHABET[bytes[i]! % PUBLIC_CODE_ALPHABET.length]!;
  }
  if (isReservedPathSegment(code)) {
    return generatePublicCode(length);
  }
  return code;
}

export function isValidPublicCodeFormat(code: string): boolean {
  if (code.length !== PUBLIC_CODE_LENGTH) return false;
  if (!/^[a-z0-9]+$/.test(code)) return false;
  return !isReservedPathSegment(code);
}

/** Placeholder segment shown in create-flow URL previews before a code exists. */
export const PUBLIC_CODE_PREVIEW_PLACEHOLDER = "xxxxxx";
