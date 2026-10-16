import type { MetadataRoute } from "next";
import { CANONICAL_SITE_URL } from "@/lib/site-metadata";

/** Indexable marketing routes only (no donation pages, admin, or manage flows). */
const STATIC_PUBLIC_PATHS = ["/", "/create", "/terms", "/privacy"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return STATIC_PUBLIC_PATHS.map((pathname) => ({
    url:
      pathname === "/"
        ? `${CANONICAL_SITE_URL}/`
        : `${CANONICAL_SITE_URL}${pathname}`,
  }));
}
