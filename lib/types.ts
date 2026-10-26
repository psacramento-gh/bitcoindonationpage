import {
  DEFAULT_ACCENT_COLOR,
  normalizeAccentColor,
  type AccentColorId,
} from "@/lib/accent-colors";
import { parseBip353Address, stripBip353Prefix } from "@/lib/bip353";
import { normalizeExternalUrl } from "@/lib/external-links";
import type { ReportReason, ReportStatus } from "@/lib/reports";

export type { ReportReason, ReportStatus } from "@/lib/reports";
export type { AccentColorId } from "@/lib/accent-colors";

export type PageStatus = "active" | "deactivated";

export type ExternalLink = {
  label: string;
  url: string;
};

export type DraftLink = ExternalLink & {
  id: string;
};

export type PageContent = {
  slug: string;
  title: string;
  intro: string;
  links: ExternalLink[];
  /** Fixed palette key; unknown values normalize to blue. */
  accentColor: AccentColorId;
  lightningAddress: string;
  bolt12Offer: string | null;
  bolt12Bip353Address: string | null;
  silentPaymentAddress: string | null;
  /** Optional human-readable PayNym; only meaningful with bip47PaymentCode. */
  bip47Paynym: string | null;
  bip47PaymentCode: string | null;
  /**
   * When true (default), public pages and embeds show the About accordion on
   * every payment card. When false, that block is omitted from the response.
   */
  showPaymentMethodDetails: boolean;
};

export type PublicPage = PageContent & {
  id: string;
  publicCode: string;
  hallmarkIdentity: string;
  createdAt: Date;
  updatedAt: Date;
  status: PageStatus;
  /** Null for legacy pages that have not yet confirmed under the lifecycle system. */
  paymentDetailsConfirmedAt: Date | null;
  confirmationDueAt: Date | null;
  deleteAfterAt: Date | null;
  /** Null for legacy pages created before terms acceptance was required. */
  termsAcceptedAt: Date | null;
  termsVersion: string | null;
  privacyVersion: string | null;
};

export type ModerationAction = "deactivated" | "reactivated";

export type ModerationEvent = {
  id: string;
  action: ModerationAction;
  reason: string | null;
  createdAt: Date;
};

export type AdminPageSummary = {
  id: string;
  publicCode: string;
  slug: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
  status: PageStatus;
  paymentDetailsConfirmedAt: Date | null;
  confirmationDueAt: Date | null;
  deleteAfterAt: Date | null;
  /** Open + reviewing reports awaiting operator attention. */
  openReportCount: number;
};

export type AdminPageDetail = PublicPage & {
  deactivatedAt: Date | null;
  moderationReason: string | null;
  events: ModerationEvent[];
};

export type AdminStatusFilter = "all" | PageStatus | "expired";

export type PageReport = {
  id: string;
  /** Null when the reported page has been deleted; snapshots remain. */
  pageId: string | null;
  pagePublicCode: string;
  pageSlug: string;
  pageTitle: string;
  reason: ReportReason;
  description: string;
  reporterEmail: string | null;
  identityProofUrl: string | null;
  status: ReportStatus;
  createdAt: Date;
  updatedAt: Date;
};

export type AdminPageReportSummary = PageReport & {
  /** Live page fields when the page still exists; otherwise the report snapshot. */
  publicCode: string;
  slug: string;
  pageStatus: PageStatus | "deleted";
};

export type AdminReportStatusFilter = "all" | ReportStatus;

export type PageDraft = {
  title: string;
  intro: string;
  links: DraftLink[];
  slug: string;
  accentColor: AccentColorId;
  lightningEnabled: boolean;
  lightningAddress: string;
  bolt12Enabled: boolean;
  bolt12Bip353Address: string;
  bolt12Offer: string;
  silentEnabled: boolean;
  silentPaymentAddress: string;
  bip47Enabled: boolean;
  bip47Paynym: string;
  /**
   * PayNym that `bip47PaymentCode` was last successfully resolved for.
   * Draft-only; used to detect stale PayNym input without wiping the code.
   */
  bip47ResolvedPaynym: string;
  bip47PaymentCode: string;
  /** Mirrors PageContent.showPaymentMethodDetails; default true. */
  showPaymentMethodDetails: boolean;
};

export function createDraftLink(
  overrides: Partial<ExternalLink> = {}
): DraftLink {
  return {
    id: crypto.randomUUID(),
    label: overrides.label ?? "",
    url: overrides.url ?? "",
  };
}

export const emptyDraft = (): PageDraft => ({
  title: "",
  intro: "",
  links: [],
  slug: "",
  accentColor: DEFAULT_ACCENT_COLOR,
  lightningEnabled: false,
  lightningAddress: "",
  bolt12Enabled: false,
  bolt12Bip353Address: "",
  bolt12Offer: "",
  silentEnabled: false,
  silentPaymentAddress: "",
  bip47Enabled: false,
  bip47Paynym: "",
  bip47ResolvedPaynym: "",
  bip47PaymentCode: "",
  showPaymentMethodDetails: true,
});

export function isLightningEnabled(
  draft: Pick<PageDraft, "lightningAddress"> & { lightningEnabled?: boolean }
): boolean {
  // Legacy drafts from before lightningEnabled existed omit the flag; treat them
  // as enabled when an address is present. Explicit false still clears it.
  if (draft.lightningEnabled === undefined) {
    return Boolean(draft.lightningAddress.trim());
  }
  return draft.lightningEnabled;
}

/** Legacy drafts may omit the flag; treat missing as shown (current behavior). */
export function isShowPaymentMethodDetails(
  draft: Pick<PageDraft, "showPaymentMethodDetails"> & {
    showPaymentMethodDetails?: boolean;
  }
): boolean {
  return draft.showPaymentMethodDetails !== false;
}

export function draftToContent(draft: PageDraft): PageContent {
  const bolt12Enabled = draft.bolt12Enabled;
  const bip353Parsed = parseBip353Address(draft.bolt12Bip353Address);
  const bip353Normalized =
    bolt12Enabled && bip353Parsed.ok ? bip353Parsed.parts.normalized : null;
  // Keep a raw trimmed address if format is incomplete so validation can surface it.
  const bip353Fallback =
    bolt12Enabled && stripBip353Prefix(draft.bolt12Bip353Address)
      ? stripBip353Prefix(draft.bolt12Bip353Address)
      : null;
  const offer = draft.bolt12Offer.trim();
  const lightningEnabled = isLightningEnabled(draft);
  return {
    slug: draft.slug.trim(),
    title: draft.title.trim(),
    intro: draft.intro.trim(),
    links: draft.links
      .filter((link) => link.label.trim() || link.url.trim())
      .map((link) => ({
        label: link.label.trim(),
        url: normalizeExternalUrl(link.url),
      })),
    // Preserve unknown values so validatePageContent can reject them.
    // Missing/empty (legacy clients) default to blue.
    accentColor: (() => {
      const raw = draft.accentColor as unknown;
      if (raw == null || raw === "") return DEFAULT_ACCENT_COLOR;
      return raw as AccentColorId;
    })(),
    lightningAddress: lightningEnabled ? draft.lightningAddress.trim() : "",
    bolt12Offer: bolt12Enabled ? offer || null : null,
    bolt12Bip353Address: bip353Normalized ?? bip353Fallback,
    silentPaymentAddress: draft.silentEnabled
      ? draft.silentPaymentAddress.trim() || null
      : null,
    bip47PaymentCode: draft.bip47Enabled
      ? draft.bip47PaymentCode.trim() || null
      : null,
    // PayNym is optional metadata; never persist without a payment code, and
    // never persist a PayNym that does not match the resolved pairing.
    bip47Paynym: (() => {
      if (!draft.bip47Enabled) return null;
      const code = draft.bip47PaymentCode.trim();
      const paynym = draft.bip47Paynym.trim();
      const resolved = draft.bip47ResolvedPaynym.trim();
      if (!code || !paynym) return null;
      if (paynym !== resolved) return null;
      return paynym;
    })(),
    showPaymentMethodDetails: isShowPaymentMethodDetails(draft),
  };
}

export function pageToDraft(page: PageContent): PageDraft {
  return {
    title: page.title,
    intro: page.intro,
    links: page.links.map((link) => createDraftLink(link)),
    slug: page.slug,
    accentColor: normalizeAccentColor(page.accentColor),
    lightningEnabled: Boolean(page.lightningAddress.trim()),
    lightningAddress: page.lightningAddress,
    bolt12Enabled: Boolean(page.bolt12Offer || page.bolt12Bip353Address),
    bolt12Bip353Address: page.bolt12Bip353Address ?? "",
    bolt12Offer: page.bolt12Offer ?? "",
    silentEnabled: Boolean(page.silentPaymentAddress),
    silentPaymentAddress: page.silentPaymentAddress ?? "",
    // Payment code is authoritative; PayNym alone never enables BIP47.
    bip47Enabled: Boolean(page.bip47PaymentCode),
    bip47Paynym: page.bip47Paynym ?? "",
    bip47ResolvedPaynym: page.bip47Paynym ?? "",
    bip47PaymentCode: page.bip47PaymentCode ?? "",
    showPaymentMethodDetails: page.showPaymentMethodDetails !== false,
  };
}
