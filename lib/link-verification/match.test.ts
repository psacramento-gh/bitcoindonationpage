import { describe, expect, it } from "vitest";
import {
  findVerificationForUrl,
  verificationLinkKey,
} from "@/lib/link-verification/match";
import type { LinkVerificationView } from "@/lib/link-verification/types";

describe("verificationLinkKey", () => {
  it("canonicalizes GitHub and domain URLs", () => {
    expect(verificationLinkKey("https://github.com/Alice")).toBe(
      "https://github.com/alice"
    );
    expect(verificationLinkKey("https://Example.com/path")).toBe(
      "https://example.com"
    );
  });

  it("finds verifications across path differences for domains", () => {
    const rows: LinkVerificationView[] = [
      {
        linkUrl: "https://example.com",
        provider: "domain",
        status: "verified",
        method: "dns_txt",
        subjectLogin: "example.com",
        verifiedAt: new Date("2026-01-01T00:00:00Z"),
        lastCheckedAt: new Date("2026-01-01T00:00:00Z"),
      },
    ];
    expect(findVerificationForUrl(rows, "https://example.com/about")?.provider).toBe(
      "domain"
    );
  });
});
