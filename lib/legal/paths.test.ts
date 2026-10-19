import { describe, expect, it } from "vitest";
import { formatLegalPublishedAt } from "@/lib/legal/format";
import { legalPath, privacyPath, termsPath } from "@/lib/legal/paths";

describe("legal paths", () => {
  it("builds canonical and versioned legal paths", () => {
    expect(termsPath()).toBe("/terms");
    expect(privacyPath()).toBe("/privacy");
    expect(termsPath("1")).toBe("/terms/1");
    expect(privacyPath("2")).toBe("/privacy/2");
    expect(legalPath("terms", "3")).toBe("/terms/3");
    expect(legalPath("privacy")).toBe("/privacy");
  });
});

describe("formatLegalPublishedAt", () => {
  it("formats UTC dates for display", () => {
    expect(formatLegalPublishedAt(new Date("2026-10-19T15:00:00.000Z"))).toBe(
      "19 Oct 2026"
    );
  });
});
