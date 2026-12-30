import { describe, expect, it } from "vitest";
import { persistedDraftsEqual } from "@/lib/manage/persisted-draft-equal";
import type { PageDraft } from "@/lib/types";

const baseDraft: PageDraft = {
  title: "Help the cats",
  intro: "Food and shelter",
  links: [],
  slug: "helpcats",
  accentColor: "blue",
  lightningEnabled: true,
  lightningAddress: "cats@wallet.example",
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
};

describe("persistedDraftsEqual", () => {
  it("treats trimmed title as equivalent to persisted server draft", () => {
    const submitted = { ...baseDraft, title: "  Help the cats  " };
    const server = { ...baseDraft, title: "Help the cats" };
    expect(persistedDraftsEqual(server, submitted)).toBe(true);
  });

  it("ignores disabled payment method fields that are cleared on save", () => {
    const submitted = {
      ...baseDraft,
      lightningEnabled: false,
      lightningAddress: " leftover@wallet.example ",
    };
    const server = {
      ...baseDraft,
      lightningEnabled: false,
      lightningAddress: "",
    };
    expect(persistedDraftsEqual(server, submitted)).toBe(true);
  });
});