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
    expect(isDonationEmbedPath("/creator/embed")).toBe(true);
    expect(isDonationEmbedPath("/creator/embed/")).toBe(true);
    expect(framePolicyForPath("/creator/embed")).toBe("allow");
    expect(isDonationEmbedPath("/creator")).toBe(false);
    expect(isDonationEmbedPath("/embed/v1.0.3.js")).toBe(false);
    expect(framePolicyForPath("/creator")).toBe("deny");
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

  it("gives immutable caching only to shipped renderer files", () => {
    expect(isPublishedEmbedAsset(`/embed/v${EMBED_RENDERER_VERSION}.js`)).toBe(true);
    expect(PUBLISHED_EMBED_FILES).toContain(`v${EMBED_RENDERER_VERSION}.js`);
    expect(isPublishedEmbedAsset("/embed/v9.9.9.js")).toBe(false);
    expect(isMissingEmbedAsset("/embed/v9.9.9.js")).toBe(true);
    expect(isMissingEmbedAsset("/embed/missing.js")).toBe(true);
    expect(isMissingEmbedAsset(`/embed/v${EMBED_RENDERER_VERSION}.js`)).toBe(false);
    expect(isMissingEmbedAsset("/creator/embed")).toBe(false);
  });
});
