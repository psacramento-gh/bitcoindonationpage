export const REPORT_REASONS = [
  "impersonation",
  "scam_fraud",
  "criminal_activity",
  "tos_violation",
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number];

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  impersonation: "Impersonation (someone is pretending to be me / my organization)",
  scam_fraud: "Scam / fraud",
  criminal_activity: "Other criminal activity",
  tos_violation: "Other Terms of service violation",
};

export const REPORT_STATUSES = [
  "open",
  "reviewing",
  "actioned",
  "dismissed",
] as const;

export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  open: "Open",
  reviewing: "Reviewing",
  actioned: "Actioned",
  dismissed: "Dismissed",
};

export const REPORT_DESCRIPTION_MAX = 2000;
export const REPORT_EMAIL_MAX = 254;
export const REPORT_IDENTITY_URL_MAX = 500;

export const ABUSE_CONTACT_EMAIL = "psacramento@proton.me";

export function isReportReason(value: string): value is ReportReason {
  return (REPORT_REASONS as readonly string[]).includes(value);
}

export function isReportStatus(value: string): value is ReportStatus {
  return (REPORT_STATUSES as readonly string[]).includes(value);
}

export function parseReportReason(value: unknown): ReportReason | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return isReportReason(trimmed) ? trimmed : null;
}

export function parseReportStatus(value: unknown): ReportStatus | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return isReportStatus(trimmed) ? trimmed : null;
}

export function normalizeReportEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > REPORT_EMAIL_MAX) return null;
  // Practical check; full RFC validation is unnecessary for optional follow-up.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return null;
  return trimmed.toLowerCase();
}

export function normalizeIdentityProofUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > REPORT_IDENTITY_URL_MAX) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function normalizeReportDescription(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > REPORT_DESCRIPTION_MAX) return null;
  return trimmed;
}
