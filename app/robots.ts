import type { MetadataRoute } from "next";
import { resolvePublicSiteOrigin } from "@/lib/site-url";

const PUBLIC_CRAWL_DISALLOW = [
  "/manage",
  "/visit",
  "/admin",
  "/api/",
  "/*/embed",
  "/*/*/embed",
] as const;

/** Explicit AI crawler user agents (isitagentready.com / common industry bots). */
const AI_CRAWLER_USER_AGENTS = [
  "GPTBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-Web",
  "anthropic-ai",
  "PerplexityBot",
  "Google-Extended",
  "CCBot",
  "Applebot-Extended",
  "Bytespider",
  "cohere-ai",
  "FacebookBot",
  "Amazonbot",
] as const;

const PUBLIC_CRAWL_ALLOW = "/";
const PUBLIC_CRAWL_DISALLOW_PATHS = [...PUBLIC_CRAWL_DISALLOW];

export default function robots(): MetadataRoute.Robots {
  const origin = resolvePublicSiteOrigin();
  return {
    rules: [
      {
        userAgent: "*",
        allow: PUBLIC_CRAWL_ALLOW,
        disallow: PUBLIC_CRAWL_DISALLOW_PATHS,
        other: {
          "Content-Signal": "search=yes, ai-input=yes, ai-train=no",
        },
      },
      ...AI_CRAWLER_USER_AGENTS.map((userAgent) => ({
        userAgent,
        allow: PUBLIC_CRAWL_ALLOW,
        disallow: PUBLIC_CRAWL_DISALLOW_PATHS,
      })),
    ],
    sitemap: `${origin}/sitemap.xml`,
  };
}
