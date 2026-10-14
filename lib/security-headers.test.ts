import { describe, expect, it } from "vitest";
import { isMissingEmbedAsset, isPublishedEmbedAsset, PUBLISHED_EMBED_FILES } from "@/lib/embed/assets";
import { EMBED_RENDERER_VERSION } from "@/lib/embed/version";
import {
  contentSecurityPolicy,
  documentSecurityHeaders,
  framePolicyForPath,
  isDonationEmbedPath,
} from "@/lib/security-headers";

describe("framing and embed cache policy", () => {
  it("allows framing only on the donation embed document", () => {
    expect(isDonationEmbedPath("/7k3m2q/creator/embed")).toBe(true);
    expect(isDonationEmbedPath("/7k3m2q/creator/embed/")).toBe(true);
    expect(framePolicyForPath("/7k3m2q/creator/embed")).toBe("allow");
    expect(isDonationEmbedPath("/creator/embed")).toBe(true);
    expect(isDonationEmbedPath("/7k3m2q/creator")).toBe(false);
    expect(isDonationEmbedPath("/creator")).toBe(false);
    expect(isDonationEmbedPath("/embed/v1.0.3.js")).toBe(false);
    expect(framePolicyForPath("/7k3m2q/creator")).toBe("deny");
    expect(framePolicyForPath("/")).toBe("deny");
  });

  it("omits X-Frame-Options and opens frame-ancestors on the embed document", () => {
    const allow = documentSecurityHeaders("allow");
    const deny = documentSecurityHeaders("deny");
    expect(allow.map((header) => header.key)).not.toContain("X-Frame-Options");
    expect(contentSecurityPolicy("allow")).toContain("frame-ancestors *");
    expect(deny).toContainEqual({ key: "X-Frame-Options", value: "DENY" });
    expect(contentSecurityPolicy("deny")).toContain("frame-ancestors 'none'");
  });

  it("allows PayNym directory avatars in img-src", () => {
    expect(contentSecurityPolicy("deny")).toContain("img-src 'self' data: blob: https://paynym.rs");
  });

  it("aligns img-src with NEXT_PUBLIC_PAYNYM_API_BASE_URL", () => {
    const previous = process.env.NEXT_PUBLIC_PAYNYM_API_BASE_URL;
    process.env.NEXT_PUBLIC_PAYNYM_API_BASE_URL = "https://mirror.example/paynym";
    try {
      expect(contentSecurityPolicy("deny")).toContain(
        "img-src 'self' data: blob: https://mirror.example"
      );
    } finally {
      if (previous === undefined) {
        delete process.env.NEXT_PUBLIC_PAYNYM_API_BASE_URL;
      } else {
        process.env.NEXT_PUBLIC_PAYNYM_API_BASE_URL = previous;
      }
    }
  });

  it("gives immutable caching only to shipped renderer files", () => {
    expect(isPublishedEmbedAsset(`/embed/v${EMBED_RENDERER_VERSION}.js`)).toBe(true);
    expect(PUBLISHED_EMBED_FILES).toContain(`v${EMBED_RENDERER_VERSION}.js`);
    expect(isPublishedEmbedAsset("/embed/v9.9.9.js")).toBe(false);
    expect(isMissingEmbedAsset("/embed/v9.9.9.js")).toBe(true);
    expect(isMissingEmbedAsset("/embed/missing.js")).toBe(true);
    expect(isMissingEmbedAsset(`/embed/v${EMBED_RENDERER_VERSION}.js`)).toBe(false);
    expect(isMissingEmbedAsset("/7k3m2q/creator/embed")).toBe(false);
  });
});
