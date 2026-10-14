import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/create", "/privacy"],
      disallow: ["/manage", "/visit", "/admin", "/api/", "/*/embed", "/*/*/embed"],
    },
  };
}
