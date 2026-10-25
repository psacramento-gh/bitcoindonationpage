import { describe, expect, it } from "vitest";
import { buildEmbedSnapshot } from "@/lib/embed/build-snapshot";
import { DEFAULT_EMBED_OPTIONS } from "@/lib/embed/types";
import type { PageContent } from "@/lib/types";

const page: PageContent = {
  slug: "creator",
  title: "Support Creator",
  intro: "Thanks for donating.",
  links: [
    { label: "Site", url: "https://example.com" },
    { label: "", url: "" },
  ],
  accentColor: "orange",
  lightningAddress: "me@example.com",
  bolt12Offer: "lno1qtestoffer",
  bolt12Bip353Address: "tips@example.com",
  silentPaymentAddress: "sp1qqtest",
  bip47Paynym: null,
  bip47PaymentCode: "PM8Ttest",
  showPaymentMethodDetails: true,
};

describe("buildEmbedSnapshot", () => {
  it("defaults to payments only", () => {
    const snapshot = buildEmbedSnapshot({
      page,
      viewFullPageUrl: "https://bitcoindonationpage.example/7k3m2q/creator",
      options: DEFAULT_EMBED_OPTIONS,
    });

    expect(snapshot).toEqual({
      v: 1,
      methods: [
        { id: "lightning", value: "me@example.com" },
        {
          id: "bolt12",
          value: "₿tips@example.com",
          rawOffer: "lno1qtestoffer",
        },
        { id: "silent", value: "sp1qqtest" },
        { id: "bip47", value: "PM8Ttest" },
      ],
    });
    expect(snapshot.title).toBeUndefined();
    expect(snapshot.description).toBeUndefined();
    expect(snapshot.links).toBeUndefined();
    expect(snapshot.viewFullPageUrl).toBeUndefined();
  });

  it("includes confirmation lifecycle timestamps when provided", () => {
    const confirmedAt = new Date(Date.UTC(2026, 9, 18, 12, 0, 0));
    const dueAt = new Date(Date.UTC(2027, 9, 18, 12, 0, 0));
    const snapshot = buildEmbedSnapshot({
      page,
      viewFullPageUrl: "https://bitcoindonationpage.example/7k3m2q/creator",
      options: DEFAULT_EMBED_OPTIONS,
      paymentDetailsConfirmedAt: confirmedAt,
      confirmationDueAt: dueAt,
    });

    expect(snapshot.paymentDetailsConfirmedAt).toBe(confirmedAt.toISOString());
    expect(snapshot.confirmationDueAt).toBe(dueAt.toISOString());
    expect(snapshot.methods.length).toBeGreaterThan(0);
  });

  it("includes optional fields when enabled", () => {
    const snapshot = buildEmbedSnapshot({
      page,
      viewFullPageUrl: "https://bitcoindonationpage.example/7k3m2q/creator",
      options: {
        includeTitle: true,
        includeDescription: true,
        includeLinks: true,
        includeViewFullPage: true,
      },
    });

    expect(snapshot.title).toBe("Support Creator");
    expect(snapshot.description).toBe("Thanks for donating.");
    expect(snapshot.links).toEqual([{ label: "Site", url: "https://example.com" }]);
    expect(snapshot.viewFullPageUrl).toBe(
      "https://bitcoindonationpage.example/7k3m2q/creator"
    );
    expect(snapshot.links?.[0]).not.toHaveProperty("verified");
  });

  it("omits empty optional content even when toggled on", () => {
    const snapshot = buildEmbedSnapshot({
      page: {
        ...page,
        title: "  ",
        intro: "",
        links: [],
      },
      viewFullPageUrl: "",
      options: {
        includeTitle: true,
        includeDescription: true,
        includeLinks: true,
        includeViewFullPage: true,
      },
    });

    expect(snapshot.title).toBeUndefined();
    expect(snapshot.description).toBeUndefined();
    expect(snapshot.links).toBeUndefined();
    expect(snapshot.viewFullPageUrl).toBeUndefined();
  });

  it("prefers PayNym as the BIP47 display value when present", () => {
    const snapshot = buildEmbedSnapshot({
      page: {
        ...page,
        bip47Paynym: "+example123",
        bip47PaymentCode: "PM8Ttest",
      },
      viewFullPageUrl: "https://bitcoindonationpage.example/7k3m2q/creator",
    });

    expect(snapshot.methods).toContainEqual({
      id: "bip47",
      value: "+example123",
      rawOffer: "PM8Ttest",
    });
  });

  it("encodes showPaymentMethodDetails only when false", () => {
    const shown = buildEmbedSnapshot({
      page,
      viewFullPageUrl: "https://bitcoindonationpage.example/7k3m2q/creator",
    });
    expect(shown.showPaymentMethodDetails).toBeUndefined();

    const hidden = buildEmbedSnapshot({
      page: { ...page, showPaymentMethodDetails: false },
      viewFullPageUrl: "https://bitcoindonationpage.example/7k3m2q/creator",
    });
    expect(hidden.showPaymentMethodDetails).toBe(false);
  });

  it("includes non-default accent colors and omits orange", () => {
    const orange = buildEmbedSnapshot({
      page,
      viewFullPageUrl: "https://bitcoindonationpage.example/7k3m2q/creator",
    });
    expect(orange.accentColor).toBeUndefined();

    const teal = buildEmbedSnapshot({
      page: { ...page, accentColor: "teal" },
      viewFullPageUrl: "https://bitcoindonationpage.example/7k3m2q/creator",
    });
    expect(teal.accentColor).toBe("teal");
  });
});
