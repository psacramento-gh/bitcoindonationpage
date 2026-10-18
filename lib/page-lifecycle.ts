import { isPageDeactivated } from "@/lib/moderation";
import type { PageStatus } from "@/lib/types";

export const CONFIRMATION_MONTHS = 12;
export const DELETION_MONTHS = 18;

export type PageLifecycleTimestamps = {
  paymentDetailsConfirmedAt: Date | null;
  confirmationDueAt: Date;
  deleteAfterAt: Date;
};

export type AdminAvailabilityLabel = "active" | "expired" | "deactivated";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** Add calendar months in UTC, clamping the day for shorter months. */
export function addCalendarMonthsUtc(date: Date, months: number): Date {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes();
  const seconds = date.getUTCSeconds();
  const ms = date.getUTCMilliseconds();

  const target = new Date(Date.UTC(year, month + months, 1, hours, minutes, seconds, ms));
  const lastDay = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)
  ).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));
  return target;
}

export function lifecycleDeadlinesFrom(confirmedAt: Date): {
  paymentDetailsConfirmedAt: Date;
  confirmationDueAt: Date;
  deleteAfterAt: Date;
} {
  return {
    paymentDetailsConfirmedAt: confirmedAt,
    confirmationDueAt: addCalendarMonthsUtc(confirmedAt, CONFIRMATION_MONTHS),
    deleteAfterAt: addCalendarMonthsUtc(confirmedAt, DELETION_MONTHS),
  };
}

export function isPageConfirmationExpired(
  page: { confirmationDueAt: Date | null | undefined },
  now: Date = new Date()
): boolean {
  if (!page.confirmationDueAt) return true;
  return page.confirmationDueAt.getTime() <= now.getTime();
}

export function isPagePastDeletionDeadline(
  page: { deleteAfterAt: Date | null | undefined },
  now: Date = new Date()
): boolean {
  if (!page.deleteAfterAt) return true;
  return page.deleteAfterAt.getTime() <= now.getTime();
}

export function isPagePubliclyAvailable(
  page: {
    status: PageStatus;
    confirmationDueAt: Date | null | undefined;
  },
  now: Date = new Date()
): boolean {
  if (isPageDeactivated(page.status)) return false;
  return !isPageConfirmationExpired(page, now);
}

export function adminAvailabilityLabel(
  page: {
    status: PageStatus;
    confirmationDueAt: Date | null | undefined;
  },
  now: Date = new Date()
): AdminAvailabilityLabel {
  if (isPageDeactivated(page.status)) return "deactivated";
  if (isPageConfirmationExpired(page, now)) return "expired";
  return "active";
}

/** Long-form UTC date for manage/public copy, e.g. "October 18, 2026". */
export function formatLifecycleDate(date: Date): string {
  return `${MONTH_NAMES[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

export function paymentConfirmationDisclaimer(
  confirmedAt: Date | null | undefined
): string {
  if (confirmedAt) {
    return `Payment details last confirmed by the creator: ${formatLifecycleDate(confirmedAt)}.`;
  }
  return "The creator has not recorded a payment-details confirmation date for this page.";
}
