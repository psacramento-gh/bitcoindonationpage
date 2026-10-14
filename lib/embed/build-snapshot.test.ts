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
  lightningAddress: "me@example.com",
  bolt12Offer: "lno1qtestoffer",
  bolt12Bip353Address: "tips@example.com",
  silentPaymentAddress: "sp1qqtest",
  bip47Paynym: null,
  bip47PaymentCode: "PM8Ttest",
};

describe("buildEmbedSnapshot", () => {
  it("defaults to payments only", () => {
    const snapshot = buildEmbedSnapshot({
      page,
      hallmarkIdentity: "abc123",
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
    expect(snapshot.hallmarkIdentity).toBeUndefined();
    expect(snapshot.title).toBeUndefined();
    expect(snapshot.description).toBeUndefined();
    expect(snapshot.links).toBeUndefined();
    expect(snapshot.viewFullPageUrl).toBeUndefined();
  });

  it("includes optional fields when enabled", () => {
    const snapshot = buildEmbedSnapshot({
      page,
      hallmarkIdentity: "abc123",
      viewFullPageUrl: "https://bitcoindonationpage.example/7k3m2q/creator",
      options: {
        includeAvatar: true,
        includeTitle: true,
        includeDescription: true,
        includeLinks: true,
        includeViewFullPage: true,
      },
    });

    expect(snapshot.hallmarkIdentity).toBe("abc123");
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
      hallmarkIdentity: "",
      viewFullPageUrl: "",
      options: {
        includeAvatar: true,
        includeTitle: true,
        includeDescription: true,
        includeLinks: true,
        includeViewFullPage: true,
      },
    });

    expect(snapshot.hallmarkIdentity).toBeUndefined();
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
      hallmarkIdentity: "abc123",
      viewFullPageUrl: "https://bitcoindonationpage.example/7k3m2q/creator",
    });

    expect(snapshot.methods).toContainEqual({
      id: "bip47",
      value: "+example123",
      rawOffer: "PM8Ttest",
    });
  });
});
