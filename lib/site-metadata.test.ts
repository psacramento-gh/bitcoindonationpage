import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CANONICAL_SITE_URL,
  DEFAULT_CANONICAL_SITE_URL,
  canonicalSiteUrl,
  publicPageMetadata,
} from "@/lib/site-metadata";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("publicPageMetadata", () => {
  it("sets canonical path, og url, and shared image paths", () => {
    const metadata = publicPageMetadata({
      title: "Example",
      description: "Short intro",
      pathname: "/create",
    });

    expect(metadata.alternates?.canonical).toBe("/create");
    expect(metadata.openGraph?.url).toBe("/create");
    expect(metadata.openGraph?.images).toEqual([
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Bitcoin Donation Page — Free, private-by-design Bitcoin donations",
      },
    ]);
    expect(metadata.twitter).toMatchObject({ card: "summary_large_image" });
    expect(metadata.twitter?.images).toEqual([
      {
        url: "/twitter-image",
        width: 1200,
        height: 630,
        alt: "Bitcoin Donation Page — Free, private-by-design Bitcoin donations",
      },
    ]);
  });

  it("uses socialTitle for absolute document titles", () => {
    const absolute = "Bitcoin Donation Page — Receive Bitcoin Support Privately";
    const metadata = publicPageMetadata({
      title: { absolute },
      description: "Home",
      pathname: "/",
      socialTitle: absolute,
    });

    expect(metadata.openGraph?.title).toBe(absolute);
    expect(metadata.twitter?.title).toBe(absolute);
  });
});

describe("CANONICAL_SITE_URL", () => {
  it("defaults to the upstream production host", () => {
    expect(DEFAULT_CANONICAL_SITE_URL).toBe("https://www.bitcoindonationpage.org");
    expect(CANONICAL_SITE_URL).toBe(DEFAULT_CANONICAL_SITE_URL);
  });

  it("prefers NEXT_PUBLIC_SITE_URL over NEXT_PUBLIC_APP_URL", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://donations.example.com");
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://preview.example.com");
    expect(canonicalSiteUrl()).toBe("https://donations.example.com");
  });

  it("falls back to NEXT_PUBLIC_APP_URL when SITE_URL is unset", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://donations.example.com");
    expect(canonicalSiteUrl()).toBe("https://donations.example.com");
  });

  it("rewrites the obsolete official vercel.app APP_URL to www", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://bitcoindonationpage.vercel.app");
    expect(canonicalSiteUrl()).toBe(DEFAULT_CANONICAL_SITE_URL);
  });
});
