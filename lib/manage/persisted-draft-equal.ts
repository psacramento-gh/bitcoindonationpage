import { draftToContent, type PageContent, type PageDraft } from "@/lib/types";

function linksEqual(a: PageContent["links"], b: PageContent["links"]): boolean {
  if (a.length !== b.length) return false;
  for (let index = 0; index < a.length; index += 1) {
    const left = a[index];
    const right = b[index];
    if (left.label !== right.label || left.url !== right.url) return false;
  }
  return true;
}

function pageContentEqual(a: PageContent, b: PageContent): boolean {
  return (
    a.slug === b.slug &&
    a.title === b.title &&
    a.intro === b.intro &&
    linksEqual(a.links, b.links) &&
    a.accentColor === b.accentColor &&
    a.lightningAddress === b.lightningAddress &&
    a.bolt12Offer === b.bolt12Offer &&
    a.bolt12Bip353Address === b.bolt12Bip353Address &&
    a.silentPaymentAddress === b.silentPaymentAddress &&
    a.bip47Paynym === b.bip47Paynym &&
    a.bip47PaymentCode === b.bip47PaymentCode &&
    a.showPaymentMethodDetails === b.showPaymentMethodDetails
  );
}

/** True when two editor drafts would persist the same page content (PATCH normalization). */
export function persistedDraftsEqual(a: PageDraft, b: PageDraft): boolean {
  return pageContentEqual(draftToContent(a), draftToContent(b));
}