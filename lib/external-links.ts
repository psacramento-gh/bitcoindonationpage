import type { ExternalLink } from "@/lib/types";

export type RecognizedLinkSite =
  | "github"
  | "instagram"
  | "x"
  | "twitch"
  | "youtube"
  | "linkedin"
  | "discord"
  | "telegram"
  | "facebook"
  | "tiktok"
  | "bluesky"
  | "other";

function hostnameOf(url: string): string | null {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

export function linkDomainLabel(url: string): string {
  return hostnameOf(url) ?? url;
}

/** Hostname plus path for compact public link rows (e.g. github.com/user). */
export function linkUrlLabel(url: string): string {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    const path = parsed.pathname.replace(/\/+$/u, "");
    if (!path || path === "/") return host;
    return `${host}${path}`;
  } catch {
    return url;
  }
}

export function linkSiteFromUrl(url: string): RecognizedLinkSite {
  const host = hostnameOf(url);
  if (!host) return "other";

  if (host === "github.com" || host.endsWith(".github.io")) return "github";
  if (host === "instagram.com" || host === "instagr.am") return "instagram";
  if (
    host === "x.com" ||
    host === "twitter.com" ||
    host === "mobile.twitter.com" ||
    host === "mobile.x.com"
  ) {
    return "x";
  }
  if (host === "twitch.tv") return "twitch";
  if (
    host === "youtube.com" ||
    host === "m.youtube.com" ||
    host === "youtu.be" ||
    host === "music.youtube.com"
  ) {
    return "youtube";
  }
  if (host === "linkedin.com" || host.endsWith(".linkedin.com")) return "linkedin";
  if (host === "discord.com" || host === "discord.gg") return "discord";
  if (host === "t.me" || host === "telegram.me" || host === "telegram.org") {
    return "telegram";
  }
  if (host === "facebook.com" || host === "fb.com" || host === "m.facebook.com") {
    return "facebook";
  }
  if (host === "tiktok.com" || host.endsWith(".tiktok.com")) return "tiktok";
  if (host === "bsky.app" || host.endsWith(".bsky.social")) return "bluesky";

  return "other";
}

export function isBlankLink(link: Pick<ExternalLink, "label" | "url">): boolean {
  return !link.label.trim() && !link.url.trim();
}

export function completedLinks(links: ExternalLink[]): ExternalLink[] {
  return links.filter((link) => link.label.trim() && link.url.trim());
}

/**
 * Trim whitespace and prepend `https://` when the value has no URI scheme.
 * Explicit schemes (`http:`, `https:`, `javascript:`, …) are left unchanged.
 * Host:port values like `example.com:8080` are treated as schemeless.
 */
export function normalizeExternalUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  // Schemes are [alpha][alphanumeric+-.]*: — omit `.` here so `host:port` is not a scheme.
  if (/^[a-zA-Z][a-zA-Z0-9+-]*:/i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}
