import type { Metadata } from "next";
import { APP_NAME } from "@/lib/constants";

/** Default canonical origin for the upstream Bitcoin Donation Page deployment. */
export const DEFAULT_CANONICAL_SITE_URL = "https://www.bitcoindonationpage.org";

/** Legacy Vercel hostname; still referenced in some env configs. */
const DEPRECATED_PUBLIC_ORIGIN = "https://bitcoindonationpage.vercel.app";

function normalizeOrigin(origin: string): string {
  return origin.replace(/\/$/, "");
}

/**
 * Canonical origin for metadataBase, absolute SEO/social URLs, and shared page links.
 * Prefers `NEXT_PUBLIC_SITE_URL`, then `NEXT_PUBLIC_APP_URL` (per `.env.example`),
 * then the upstream default. Obsolete official Vercel hosts map to the default www URL.
 */
export function canonicalSiteUrl(): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (siteUrl) return normalizeOrigin(siteUrl);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (appUrl) {
    const normalized = normalizeOrigin(appUrl);
    if (normalized === DEPRECATED_PUBLIC_ORIGIN) {
      return DEFAULT_CANONICAL_SITE_URL;
    }
    return normalized;
  }
  return DEFAULT_CANONICAL_SITE_URL;
}

/** Canonical production origin for absolute social and SEO URLs. */
export const CANONICAL_SITE_URL = canonicalSiteUrl();

const OG_IMAGE_PATH = "/opengraph-image";
const TWITTER_IMAGE_PATH = "/twitter-image";
const OG_IMAGE_ALT = `${APP_NAME} — Free, private-by-design Bitcoin donations`;

const sharedOpenGraphImages: NonNullable<Metadata["openGraph"]>["images"] = [
  {
    url: OG_IMAGE_PATH,
    width: 1200,
    height: 630,
    alt: OG_IMAGE_ALT,
  },
];

const sharedTwitterImages: NonNullable<Metadata["twitter"]>["images"] = [
  {
    url: TWITTER_IMAGE_PATH,
    width: 1200,
    height: 630,
    alt: OG_IMAGE_ALT,
  },
];

type PublicPageMetadataOptions = {
  title?: Metadata["title"];
  description?: string;
  pathname: string;
  /** Use when `title` is `{ absolute: string }` so Open Graph gets the full string. */
  socialTitle?: string;
  /** Open Graph / Twitter description when it should differ from the meta description. */
  socialDescription?: string;
  robots?: Metadata["robots"];
};

function normalizePath(pathname: string): string {
  if (!pathname.startsWith("/")) return `/${pathname}`;
  return pathname;
}

/** Canonical URL, Open Graph/Twitter preview images, and shared social fields for public routes. */
export function publicPageMetadata({
  title,
  description,
  pathname,
  socialTitle,
  socialDescription,
  robots,
}: PublicPageMetadataOptions): Metadata {
  const path = normalizePath(pathname);
  const resolvedSocialTitle =
    socialTitle ??
    (typeof title === "string" ? title : undefined);
  const resolvedSocialDescription = socialDescription ?? description;

  return {
    ...(title !== undefined && { title }),
    ...(description !== undefined && { description }),
    ...(robots !== undefined && { robots }),
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      images: sharedOpenGraphImages,
      ...(resolvedSocialDescription !== undefined && { description: resolvedSocialDescription }),
      ...(resolvedSocialTitle !== undefined && { title: resolvedSocialTitle }),
    },
    twitter: {
      card: "summary_large_image",
      images: sharedTwitterImages,
      ...(resolvedSocialDescription !== undefined && { description: resolvedSocialDescription }),
      ...(resolvedSocialTitle !== undefined && { title: resolvedSocialTitle }),
    },
  };
}
