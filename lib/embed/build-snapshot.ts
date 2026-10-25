import {
  DEFAULT_ACCENT_COLOR,
  normalizeAccentColor,
} from "@/lib/accent-colors";
import { formatBip353Display } from "@/lib/bip353";
import { completedLinks } from "@/lib/external-links";
import type { PageContent } from "@/lib/types";
import {
  DEFAULT_EMBED_OPTIONS,
  type EmbedOptions,
  type EmbedPaymentMethod,
  type EmbedSnapshot,
} from "@/lib/embed/types";

export function paymentMethodsFromContent(
  page: PageContent
): EmbedPaymentMethod[] {
  const methods: EmbedPaymentMethod[] = [];

  if (page.lightningAddress.trim()) {
    methods.push({
      id: "lightning",
      value: page.lightningAddress.trim(),
    });
  }

  if (page.bolt12Offer) {
    if (page.bolt12Bip353Address) {
      methods.push({
        id: "bolt12",
        value: formatBip353Display(page.bolt12Bip353Address),
        rawOffer: page.bolt12Offer,
      });
    } else {
      methods.push({
        id: "bolt12",
        value: page.bolt12Offer,
      });
    }
  }

  if (page.silentPaymentAddress) {
    methods.push({
      id: "silent",
      value: page.silentPaymentAddress,
    });
  }

  if (page.bip47PaymentCode) {
    if (page.bip47Paynym) {
      methods.push({
        id: "bip47",
        value: page.bip47Paynym,
        rawOffer: page.bip47PaymentCode,
      });
    } else {
      methods.push({
        id: "bip47",
        value: page.bip47PaymentCode,
      });
    }
  }

  return methods;
}

export function buildEmbedSnapshot(input: {
  page: PageContent;
  viewFullPageUrl: string;
  options?: Partial<EmbedOptions>;
  paymentDetailsConfirmedAt?: Date | null;
  confirmationDueAt?: Date | null;
}): EmbedSnapshot {
  const options: EmbedOptions = {
    ...DEFAULT_EMBED_OPTIONS,
    ...input.options,
  };

  const accentColor = normalizeAccentColor(input.page.accentColor);
  const snapshot: EmbedSnapshot = {
    v: 1,
    methods: paymentMethodsFromContent(input.page),
  };

  // Only encode the opt-out so older snapshots without the field keep showing details.
  if (input.page.showPaymentMethodDetails === false) {
    snapshot.showPaymentMethodDetails = false;
  }

  // Omit the default to keep older-looking snapshots small; renderer defaults to orange.
  if (accentColor !== DEFAULT_ACCENT_COLOR) {
    snapshot.accentColor = accentColor;
  }

  if (options.includeTitle && input.page.title.trim()) {
    snapshot.title = input.page.title.trim();
  }

  if (options.includeDescription && input.page.intro.trim()) {
    snapshot.description = input.page.intro.trim();
  }

  if (options.includeLinks) {
    const links = completedLinks(input.page.links).map((link) => ({
      label: link.label.trim(),
      url: link.url.trim(),
    }));
    if (links.length > 0) {
      snapshot.links = links;
    }
  }

  if (options.includeViewFullPage && input.viewFullPageUrl) {
    snapshot.viewFullPageUrl = input.viewFullPageUrl;
  }

  if (input.paymentDetailsConfirmedAt) {
    snapshot.paymentDetailsConfirmedAt = input.paymentDetailsConfirmedAt.toISOString();
  }
  if (input.confirmationDueAt) {
    snapshot.confirmationDueAt = input.confirmationDueAt.toISOString();
  }

  return snapshot;
}
