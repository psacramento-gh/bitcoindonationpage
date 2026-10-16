import type { MetadataRoute } from "next";
import { CANONICAL_SITE_URL } from "@/lib/site-metadata";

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

/** Per-group directive: specific user agents do not inherit from `*`. */
const CONTENT_SIGNAL_PREFERENCES = {
  "Content-Signal": "search=yes, ai-input=yes, ai-train=no",
} as const;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: PUBLIC_CRAWL_ALLOW,
        disallow: PUBLIC_CRAWL_DISALLOW_PATHS,
        other: CONTENT_SIGNAL_PREFERENCES,
      },
      ...AI_CRAWLER_USER_AGENTS.map((userAgent) => ({
        userAgent,
        allow: PUBLIC_CRAWL_ALLOW,
        disallow: PUBLIC_CRAWL_DISALLOW_PATHS,
        other: CONTENT_SIGNAL_PREFERENCES,
      })),
    ],
    sitemap: `${CANONICAL_SITE_URL}/sitemap.xml`,
  };
}
