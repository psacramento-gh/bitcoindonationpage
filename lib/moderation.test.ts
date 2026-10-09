import { describe, expect, it } from "vitest";
import {
  escapeLikePattern,
  formatModerationHistoryLine,
  isModerationReason,
  isPageActive,
  donationPageDocumentTitle,
  isPageDeactivated,
  normalizePageStatus,
  parseModerationReason,
} from "@/lib/moderation";

describe("page status", () => {
  it("treats only deactivated as deactivated", () => {
    expect(isPageActive("active")).toBe(true);
    expect(isPageDeactivated("deactivated")).toBe(true);
    expect(normalizePageStatus("deactivated")).toBe("deactivated");
    expect(normalizePageStatus("anything-else")).toBe("active");
  });

  it("hides a deactivated page title from the document", () => {
    expect(donationPageDocumentTitle(null)).toBe("Page not found");
    expect(donationPageDocumentTitle({ title: "Creator name", status: "deactivated" })).toBe(
      "Page unavailable"
    );
    expect(donationPageDocumentTitle({ title: "Creator name", status: "active" })).toBe(
      "Creator name"
    );
  });
});

describe("moderation reasons", () => {
  it("accepts suggested internal reasons", () => {
    expect(isModerationReason("Impersonation")).toBe(true);
    expect(parseModerationReason("Spam")).toBe("Spam");
    expect(parseModerationReason("")).toBeNull();
    expect(parseModerationReason("not-a-reason")).toBeNull();
  });
});

describe("history formatting", () => {
  it("formats deactivation with an optional reason", () => {
    const createdAt = new Date("2026-09-09T12:00:00.000Z");
    expect(
      formatModerationHistoryLine({
        action: "deactivated",
        reason: "Impersonation",
        createdAt,
      })
    ).toBe("Deactivated · 9 Sep 2026 · Impersonation");
    expect(
      formatModerationHistoryLine({
        action: "reactivated",
        reason: null,
        createdAt,
      })
    ).toBe("Reactivated · 9 Sep 2026");
  });

  it("escapes LIKE wildcards", () => {
    expect(escapeLikePattern("100%_off\\now")).toBe("100\\%\\_off\\\\now");
  });
});
