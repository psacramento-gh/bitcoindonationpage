import type { Metadata } from "next";
import { APP_NAME } from "@/lib/constants";

/** Canonical production origin for absolute social and SEO URLs. */
export const CANONICAL_SITE_URL = "https://www.bitcoindonationpage.org";

const OG_IMAGE_PATH = "/opengraph-image";
const TWITTER_IMAGE_PATH = "/twitter-image";
const OG_IMAGE_ALT = `${APP_NAME} — Receive Bitcoin support privately`;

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
  robots,
}: PublicPageMetadataOptions): Metadata {
  const path = normalizePath(pathname);
  const resolvedSocialTitle =
    socialTitle ??
    (typeof title === "string" ? title : undefined);

  return {
    ...(title !== undefined && { title }),
    ...(description !== undefined && { description }),
    ...(robots !== undefined && { robots }),
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      images: sharedOpenGraphImages,
      ...(description !== undefined && { description }),
      ...(resolvedSocialTitle !== undefined && { title: resolvedSocialTitle }),
    },
    twitter: {
      card: "summary_large_image",
      images: sharedTwitterImages,
      ...(description !== undefined && { description }),
      ...(resolvedSocialTitle !== undefined && { title: resolvedSocialTitle }),
    },
  };
}
