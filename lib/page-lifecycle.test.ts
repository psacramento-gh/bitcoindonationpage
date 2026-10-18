import { describe, expect, it } from "vitest";
import {
  addCalendarMonthsUtc,
  adminAvailabilityLabel,
  formatLifecycleDate,
  isPageConfirmationExpired,
  isPagePastDeletionDeadline,
  isPagePubliclyAvailable,
  lifecycleDeadlinesFrom,
  paymentConfirmationDisclaimer,
} from "@/lib/page-lifecycle";

describe("addCalendarMonthsUtc", () => {
  it("adds calendar months in UTC", () => {
    const start = new Date(Date.UTC(2026, 9, 18, 12, 0, 0));
    expect(addCalendarMonthsUtc(start, 12).toISOString()).toBe(
      "2027-10-18T12:00:00.000Z"
    );
    expect(addCalendarMonthsUtc(start, 18).toISOString()).toBe(
      "2028-04-18T12:00:00.000Z"
    );
  });

  it("clamps month-end dates", () => {
    const start = new Date(Date.UTC(2026, 0, 31, 8, 30, 0));
    expect(addCalendarMonthsUtc(start, 1).toISOString()).toBe(
      "2026-02-28T08:30:00.000Z"
    );
  });

  it("handles leap years", () => {
    const start = new Date(Date.UTC(2024, 1, 29, 0, 0, 0));
    expect(addCalendarMonthsUtc(start, 12).toISOString()).toBe(
      "2025-02-28T00:00:00.000Z"
    );
  });
});

describe("lifecycleDeadlinesFrom", () => {
  it("sets confirmation and deletion deadlines", () => {
    const confirmedAt = new Date(Date.UTC(2026, 9, 18, 0, 0, 0));
    const deadlines = lifecycleDeadlinesFrom(confirmedAt);
    expect(deadlines.paymentDetailsConfirmedAt).toEqual(confirmedAt);
    expect(deadlines.confirmationDueAt.toISOString()).toBe("2027-10-18T00:00:00.000Z");
    expect(deadlines.deleteAfterAt.toISOString()).toBe("2028-04-18T00:00:00.000Z");
  });
});

describe("availability predicates", () => {
  const base = {
    status: "active" as const,
    confirmationDueAt: new Date(Date.UTC(2027, 9, 18)),
    deleteAfterAt: new Date(Date.UTC(2028, 3, 18)),
  };

  it("keeps pages available before confirmation deadline", () => {
    const now = new Date(Date.UTC(2027, 9, 17, 23, 59, 59));
    expect(isPageConfirmationExpired(base, now)).toBe(false);
    expect(isPagePubliclyAvailable(base, now)).toBe(true);
  });

  it("expires at the confirmation deadline", () => {
    const now = new Date(Date.UTC(2027, 9, 18));
    expect(isPageConfirmationExpired(base, now)).toBe(true);
    expect(isPagePubliclyAvailable(base, now)).toBe(false);
    expect(isPagePastDeletionDeadline(base, now)).toBe(false);
  });

  it("marks pages past deletion as irrecoverable", () => {
    const now = new Date(Date.UTC(2028, 3, 18));
    expect(isPagePastDeletionDeadline(base, now)).toBe(true);
  });

  it("keeps moderated pages unavailable even when confirmation is current", () => {
    expect(
      isPagePubliclyAvailable(
        { ...base, status: "deactivated" },
        new Date(Date.UTC(2026, 9, 18))
      )
    ).toBe(false);
  });

  it("labels admin availability independently of moderation history", () => {
    expect(adminAvailabilityLabel(base, new Date(Date.UTC(2026, 9, 18)))).toBe("active");
    expect(adminAvailabilityLabel(base, new Date(Date.UTC(2027, 9, 18)))).toBe("expired");
    expect(
      adminAvailabilityLabel(
        { ...base, status: "deactivated" },
        new Date(Date.UTC(2027, 9, 18))
      )
    ).toBe("deactivated");
  });
});

describe("display helpers", () => {
  it("formats long UTC dates", () => {
    expect(formatLifecycleDate(new Date(Date.UTC(2026, 9, 18)))).toBe(
      "October 18, 2026"
    );
  });

  it("uses neutral wording without a confirmation date", () => {
    expect(paymentConfirmationDisclaimer(null)).toContain(
      "has not recorded a payment-details confirmation date"
    );
    expect(paymentConfirmationDisclaimer(new Date(Date.UTC(2026, 9, 18)))).toBe(
      "Payment details last confirmed by the creator: October 18, 2026."
    );
  });
});
