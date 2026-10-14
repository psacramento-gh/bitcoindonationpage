import {
  CANONICAL_SITE_URL,
  canonicalSiteUrl,
} from "@/lib/site-metadata";
import { publicPagePath } from "@/lib/page-urls";
import { PUBLIC_CODE_PREVIEW_PLACEHOLDER } from "@/lib/slugs";

/**
 * Legacy Vercel hostnames for the official deployment. Still present in some env
 * configs; user-facing URLs should use the custom domain instead.
 */
const DEPRECATED_PUBLIC_ORIGINS = new Set([
  "https://bitcoindonationpage.vercel.app",
]);

export function normalizeSiteOrigin(origin: string): string {
  return origin.replace(/\/$/, "");
}

export function isDeprecatedPublicOrigin(origin: string): boolean {
  return DEPRECATED_PUBLIC_ORIGINS.has(normalizeSiteOrigin(origin));
}

function applyPublicOriginOverride(origin: string): string {
  if (isDeprecatedPublicOrigin(origin)) {
    return normalizeSiteOrigin(canonicalSiteUrl());
  }
  return normalizeSiteOrigin(origin);
}

function originFromConfig(candidate?: string): string | undefined {
  const trimmed = candidate?.trim();
  if (!trimmed) return undefined;
  return applyPublicOriginOverride(trimmed);
}

/**
 * Origin for user-facing absolute URLs (slug previews, embed copy, share links).
 * Honors `baseUrl` and `NEXT_PUBLIC_APP_URL` so self-hosted deployments can use
 * their own domain or `*.vercel.app` host; only known obsolete official hosts
 * are rewritten to the canonical site URL.
 */
export function resolvePublicSiteOrigin(baseUrl?: string): string {
  return (
    originFromConfig(baseUrl) ||
    originFromConfig(process.env.NEXT_PUBLIC_APP_URL) ||
    originFromConfig(process.env.NEXT_PUBLIC_SITE_URL) ||
    normalizeSiteOrigin(CANONICAL_SITE_URL)
  );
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
