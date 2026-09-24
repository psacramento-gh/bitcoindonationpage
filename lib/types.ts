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
  lightningAddress: string;
  bolt12Offer: string | null;
  silentPaymentAddress: string | null;
  bip47PaymentCode: string | null;
};

export type PublicPage = PageContent & {
  id: string;
  hallmarkIdentity: string;
  createdAt: Date;
  updatedAt: Date;
  status: PageStatus;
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
  slug: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
  status: PageStatus;
};

export type AdminPageDetail = PublicPage & {
  deactivatedAt: Date | null;
  moderationReason: string | null;
  events: ModerationEvent[];
};

export type AdminStatusFilter = "all" | PageStatus;

export type PageDraft = {
  title: string;
  intro: string;
  links: DraftLink[];
  slug: string;
  lightningAddress: string;
  bolt12Enabled: boolean;
  bolt12Offer: string;
  silentEnabled: boolean;
  silentPaymentAddress: string;
  bip47Enabled: boolean;
  bip47PaymentCode: string;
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
  lightningAddress: "",
  bolt12Enabled: false,
  bolt12Offer: "",
  silentEnabled: false,
  silentPaymentAddress: "",
  bip47Enabled: false,
  bip47PaymentCode: "",
});

export function draftToContent(draft: PageDraft): PageContent {
  return {
    slug: draft.slug.trim(),
    title: draft.title.trim(),
    intro: draft.intro.trim(),
    links: draft.links
      .filter((link) => link.label.trim() || link.url.trim())
      .map((link) => ({
        label: link.label.trim(),
        url: link.url.trim(),
      })),
    lightningAddress: draft.lightningAddress.trim(),
    bolt12Offer: draft.bolt12Enabled ? draft.bolt12Offer.trim() || null : null,
    silentPaymentAddress: draft.silentEnabled
      ? draft.silentPaymentAddress.trim() || null
      : null,
    bip47PaymentCode: draft.bip47Enabled
      ? draft.bip47PaymentCode.trim() || null
      : null,
  };
}

export function pageToDraft(page: PageContent): PageDraft {
  return {
    title: page.title,
    intro: page.intro,
    links: page.links.map((link) => createDraftLink(link)),
    slug: page.slug,
    lightningAddress: page.lightningAddress,
    bolt12Enabled: Boolean(page.bolt12Offer),
    bolt12Offer: page.bolt12Offer ?? "",
    silentEnabled: Boolean(page.silentPaymentAddress),
    silentPaymentAddress: page.silentPaymentAddress ?? "",
    bip47Enabled: Boolean(page.bip47PaymentCode),
    bip47PaymentCode: page.bip47PaymentCode ?? "",
  };
}
