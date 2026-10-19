import { describe, expect, it } from "vitest";
import {
  normalizeIdentityProofUrl,
  normalizeReportDescription,
  normalizeReportEmail,
  parseReportReason,
  parseReportStatus,
} from "@/lib/reports";

describe("report helpers", () => {
  it("parses known reasons and statuses", () => {
    expect(parseReportReason("scam_fraud")).toBe("scam_fraud");
    expect(parseReportReason("nope")).toBeNull();
    expect(parseReportStatus("reviewing")).toBe("reviewing");
    expect(parseReportStatus("done")).toBeNull();
  });

  it("validates optional email and identity URL", () => {
    expect(normalizeReportEmail("  Me@Example.COM ")).toBe("me@example.com");
    expect(normalizeReportEmail("not-an-email")).toBeNull();
    expect(normalizeIdentityProofUrl("https://example.org/me")).toBe(
      "https://example.org/me"
    );
    expect(normalizeIdentityProofUrl("ftp://example.org")).toBeNull();
  });

  it("requires a non-empty description within the limit", () => {
    expect(normalizeReportDescription("  hello  ")).toBe("hello");
    expect(normalizeReportDescription("   ")).toBeNull();
    expect(normalizeReportDescription("x".repeat(2001))).toBeNull();
  });
});
