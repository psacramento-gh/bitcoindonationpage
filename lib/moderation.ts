import type { ModerationAction, PageStatus } from "@/lib/types";

export const PAGE_STATUS = {
  active: "active",
  deactivated: "deactivated",
} as const satisfies Record<PageStatus, PageStatus>;

export const MODERATION_REASON_LABELS = [
  "Impersonation",
  "Fraud or scam",
  "Spam",
  "Malicious content",
  "Prohibited fundraising",
  "Harassment",
  "Other",
] as const;

export type ModerationReasonLabel = (typeof MODERATION_REASON_LABELS)[number];

export function isPageActive(status: PageStatus): boolean {
  return status === PAGE_STATUS.active;
}

export function isPageDeactivated(status: PageStatus): boolean {
  return status === PAGE_STATUS.deactivated;
}

/** Document title for a public page or its embed. Unavailable pages stay unlabeled. */
export function donationPageDocumentTitle(
  page: { title: string; status: PageStatus } | null | undefined
): string {
  if (!page) return "Page not found";
  if (isPageDeactivated(page.status)) return "Page unavailable";
  return page.title;
}

/** Title used when a page exists but must not expose content (expired or deactivated). */
export function unavailableDonationPageDocumentTitle(): string {
  return "Page unavailable";
}

export function normalizePageStatus(value: string | null | undefined): PageStatus {
  return value === PAGE_STATUS.deactivated ? PAGE_STATUS.deactivated : PAGE_STATUS.active;
}

export function isModerationReason(value: string): value is ModerationReasonLabel {
  return (MODERATION_REASON_LABELS as readonly string[]).includes(value);
}

export function parseModerationReason(value: unknown): ModerationReasonLabel | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return isModerationReason(trimmed) ? trimmed : null;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

export function formatModerationDate(date: Date): string {
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

export function formatModerationHistoryLine(event: {
  action: ModerationAction;
  reason: string | null;
  createdAt: Date;
}): string {
  const actionLabel = event.action === "deactivated" ? "Deactivated" : "Reactivated";
  const date = formatModerationDate(event.createdAt);
  return event.reason ? `${actionLabel} · ${date} · ${event.reason}` : `${actionLabel} · ${date}`;
}

export function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}
