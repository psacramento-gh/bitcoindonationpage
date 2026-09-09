import { RESERVED_SLUGS, SLUG_MAX, SLUG_MIN } from "@/lib/constants";

const SLUG_PATTERN = new RegExp(`^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){${SLUG_MIN - 1},${SLUG_MAX - 1}}$`);

export type SlugIssue =
  | "too_short"
  | "too_long"
  | "invalid"
  | "reserved"
  | "taken";

export function normalizeSlugInput(value: string): string {
  return value.trim().toLowerCase();
}

export function slugFormatError(
  slug: string,
  options?: { currentSlug?: string }
): string | null {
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
  if (isReservedSlug(slug) && options?.currentSlug !== slug) {
    return "That URL is reserved by the application. Choose a different slug.";
  }
  return null;
}

export function isReservedSlug(slug: string): boolean {
  const lower = slug.toLowerCase();
  return (RESERVED_SLUGS as readonly string[]).includes(lower);
}

export function isValidSlugFormat(slug: string): boolean {
  return slugFormatError(slug) === null;
}
