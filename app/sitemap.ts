import type { MetadataRoute } from "next";
import { resolvePublicSiteOrigin } from "@/lib/site-url";

/** Indexable marketing routes only (no donation pages, admin, or manage flows). */
const STATIC_PUBLIC_PATHS = ["/", "/create", "/terms", "/privacy"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = resolvePublicSiteOrigin();
  return STATIC_PUBLIC_PATHS.map((pathname) => ({
    url: pathname === "/" ? `${origin}/` : `${origin}${pathname}`,
  }));
}
