import { describe, expect, it } from "vitest";
import { publicPageUrl } from "@/lib/http";
import {
  publicPageUrlFromOrigin,
  resolveSlugPreviewOrigin,
  siteHostLabel,
} from "@/lib/site-url";
import { PUBLIC_CODE_PREVIEW_PLACEHOLDER } from "@/lib/slugs";

describe("site-url", () => {
  it("resolves preview origin from baseUrl", () => {
    expect(resolveSlugPreviewOrigin("https://preview.example")).toBe(
      "https://preview.example"
    );
  });

  it("falls back to canonical production origin", () => {
    expect(resolveSlugPreviewOrigin("")).toBe(
      "https://www.bitcoindonationpage.org"
    );
  });

  it("publicPageUrl matches metadataBase canonical origin", () => {
    expect(publicPageUrl("7k3m2q", "my-page")).toBe(
      "https://www.bitcoindonationpage.org/7k3m2q/my-page"
    );
  });

  it("rewrites the official project's obsolete vercel.app host", () => {
    expect(
      resolveSlugPreviewOrigin("https://bitcoindonationpage.vercel.app")
    ).toBe("https://www.bitcoindonationpage.org");
  });

  it("keeps other self-hosted vercel.app origins", () => {
    expect(
      resolveSlugPreviewOrigin("https://my-donations.vercel.app")
    ).toBe("https://my-donations.vercel.app");
  });

  it("builds host label and public URLs with publicCode", () => {
    expect(siteHostLabel("http://localhost:3000")).toBe("localhost:3000");
    expect(publicPageUrlFromOrigin("http://localhost:3000", "7k3m2q", "my-page")).toBe(
      "http://localhost:3000/7k3m2q/my-page"
    );
    expect(publicPageUrlFromOrigin("http://localhost:3000", "", "my-page")).toBe(
      `http://localhost:3000/${PUBLIC_CODE_PREVIEW_PLACEHOLDER}/my-page`
    );
  });
});
