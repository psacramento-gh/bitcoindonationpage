import { escapeHtmlAttribute } from "@/lib/embed/encode";
import type { EmbedOptions } from "@/lib/embed/types";

export const DONATION_BADGE_PATH = "/badges/donate.svg";
export const DONATION_BADGE_ALT = "Bitcoin donations";

export type LinkPresentation = "url" | "html" | "markdown";

export function joinOrigin(origin: string, path: string): string {
  const base = origin.replace(/\/$/, "");
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${base}${suffix}`;
}

export function publicDonationUrl(
  origin: string,
  publicCode: string,
  slug: string
): string {
  return joinOrigin(
    origin,
    `/${encodeURIComponent(publicCode)}/${encodeURIComponent(slug)}`
  );
}

export function embedVisibilityQuery(options: EmbedOptions): string {
  const params = new URLSearchParams();
  if (!options.includeAvatar) params.set("avatar", "0");
  if (!options.includeTitle) params.set("title", "0");
  if (!options.includeDescription) params.set("description", "0");
  if (!options.includeLinks) params.set("links", "0");
  if (options.includeViewFullPage) params.set("view", "1");
  return params.toString();
}

export function donationEmbedUrl(
  origin: string,
  publicCode: string,
  slug: string,
  query = ""
): string {
  const url = joinOrigin(
    origin,
    `/${encodeURIComponent(publicCode)}/${encodeURIComponent(slug)}/embed`
  );
  return query ? `${url}?${query}` : url;
}

export function donationBadgeUrl(origin: string): string {
  return joinOrigin(origin, DONATION_BADGE_PATH);
}

export function buildDirectLink(pageUrl: string): string {
  return pageUrl;
}

export function buildHtmlBadge(input: { pageUrl: string; badgeUrl: string }): string {
  const href = escapeHtmlAttribute(input.pageUrl);
  const src = escapeHtmlAttribute(input.badgeUrl);
  return `<a href="${href}"><img src="${src}" alt="${DONATION_BADGE_ALT}" height="28" /></a>`;
}

export function buildMarkdownBadge(input: { pageUrl: string; badgeUrl: string }): string {
  return `[![${DONATION_BADGE_ALT}](${input.badgeUrl})](${input.pageUrl})`;
}

export function buildLinkSnippet(input: {
  presentation: LinkPresentation;
  pageUrl: string;
  badgeUrl: string;
}): string {
  if (input.presentation === "html") {
    return buildHtmlBadge({ pageUrl: input.pageUrl, badgeUrl: input.badgeUrl });
  }
  if (input.presentation === "markdown") {
    return buildMarkdownBadge({ pageUrl: input.pageUrl, badgeUrl: input.badgeUrl });
  }
  return buildDirectLink(input.pageUrl);
}
