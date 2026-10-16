import type { MetadataRoute } from "next";
import { resolvePublicSiteOrigin } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const origin = resolvePublicSiteOrigin();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/manage", "/visit", "/admin", "/api/", "/*/embed", "/*/*/embed"],
    },
    sitemap: `${origin}/sitemap.xml`,
  };
}
