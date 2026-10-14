import { CANONICAL_SITE_URL } from "@/lib/site-metadata";
import { publicPagePath } from "@/lib/page-urls";
import { PUBLIC_CODE_PREVIEW_PLACEHOLDER } from "@/lib/slugs";

const VERCEL_APP_HOST_SUFFIX = ".vercel.app";

export function normalizeSiteOrigin(origin: string): string {
  return origin.replace(/\/$/, "");
}

/** Vercel deployment hostnames are not public share/preview URLs. */
export function isVercelAppOrigin(origin: string): boolean {
  try {
    const host = new URL(normalizeSiteOrigin(origin)).hostname;
    return host === "vercel.app" || host.endsWith(VERCEL_APP_HOST_SUFFIX);
  } catch {
    return false;
  }
}

/**
 * Origin for user-facing absolute URLs (slug previews, embed copy, share links).
 * Ignores *.vercel.app values from env or server props so production never advertises them.
 */
export function resolvePublicSiteOrigin(baseUrl?: string): string {
  const fromProp = baseUrl?.trim();
  if (fromProp && !isVercelAppOrigin(fromProp)) {
    return normalizeSiteOrigin(fromProp);
  }
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (fromEnv && !isVercelAppOrigin(fromEnv)) {
    return normalizeSiteOrigin(fromEnv);
  }
  return normalizeSiteOrigin(CANONICAL_SITE_URL);
}

/** Origin used for public page URL previews in the create/manage flows. */
export function resolveSlugPreviewOrigin(baseUrl?: string): string {
  return resolvePublicSiteOrigin(baseUrl);
}

export function siteHostLabel(origin: string): string {
  try {
    const base = origin.includes("://") ? origin : `https://${origin}`;
    return new URL(base).host;
  } catch {
    return new URL(CANONICAL_SITE_URL).host;
  }
}

export function publicPageUrlFromOrigin(
  origin: string,
  publicCode: string,
  slug: string
): string {
  const base = origin.includes("://") ? origin : `https://${origin}`;
  const url = new URL(base);
  const code = publicCode.trim() || PUBLIC_CODE_PREVIEW_PLACEHOLDER;
  const segment = slug.trim();
  if (!segment) return `${url.origin}/`;
  return `${url.origin}${publicPagePath(code, segment)}`;
}
