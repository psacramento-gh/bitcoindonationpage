import { describe, expect, it } from "vitest";
import {
  publicPageUrlFromOrigin,
  resolveSlugPreviewOrigin,
  siteHostLabel,
} from "@/lib/site-url";

describe("site-url", () => {
  it("resolves preview origin from baseUrl", () => {
    expect(resolveSlugPreviewOrigin("https://preview.example")).toBe(
      "https://preview.example"
    );
  });

  it("falls back to canonical production origin", () => {
    expect(resolveSlugPreviewOrigin("")).toBe("https://bitcoindonationpage.org");
  });

  it("builds host label and public URLs", () => {
    expect(siteHostLabel("http://localhost:3000")).toBe("localhost:3000");
    expect(publicPageUrlFromOrigin("http://localhost:3000", "my-page")).toBe(
      "http://localhost:3000/my-page"
    );
  });
});
