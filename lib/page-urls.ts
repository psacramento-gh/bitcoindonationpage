import { isValidPublicCodeFormat } from "@/lib/slugs";

/** Relative path for a public donation page. */
export function publicPagePath(publicCode: string, slug: string): string {
  return `/${encodeURIComponent(publicCode)}/${encodeURIComponent(slug)}`;
}

/** Relative path for a donation page embed. */
export function publicEmbedPath(publicCode: string, slug: string): string {
  return `${publicPagePath(publicCode, slug)}/embed`;
}

/**
 * True for live public donation routes (`/{publicCode}/…`), including
 * deactivated/expired notices under the same path shape.
 */
export function isPublicDonationPathname(pathname: string): boolean {
  const segment = pathname.split("/").filter(Boolean)[0];
  return Boolean(segment && isValidPublicCodeFormat(segment));
}
