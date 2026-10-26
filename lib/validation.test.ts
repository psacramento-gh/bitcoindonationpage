import { describe, expect, it } from "vitest";
import { bech32m } from "@scure/base";
import { secp256k1 } from "@noble/curves/secp256k1.js";
import {
  canAdvanceCreateStep,
  clearFieldErrorsForDraftKey,
  isBip47SetupComplete,
  validateBip353Address,
  validateBip47PaymentCode,
  validateBip47Setup,
  validateBolt12Offer,
  validateBolt12Setup,
  normalizeDraftLinks,
  normalizeExternalUrl,
  validateExternalUrl,
  validateLightningAddress,
  validateLinkRow,
  validateDraftPaymentMethods,
  validatePageContent,
  validatePaynym,
  validateSilentPaymentAddress,
} from "@/lib/validation";
import { slugFormatError } from "@/lib/slugs";
import { createDraftLink, draftToContent, emptyDraft, pageToDraft } from "@/lib/types";
import { EXAMPLE_PAGE_SLUG } from "@/lib/constants";
import {
  editKeyVerifier,
  generateEditKey,
  hallmarkIdentityFromEditKey,
  verifyAdminPassword,
} from "@/lib/crypto";
import { linkSiteFromUrl, linkUrlLabel } from "@/lib/external-links";

const BIP47_EXAMPLE =
  "PM8TJTLJbPRGxSbc8EJi42Wrr6QbNSaSSVJ5Y3E4pbCYiTHUskHg13935Ubb7q8tx9GVbh2UuRnBc3WSyJHhUrw8KhprKnn9eDznYGieTzFcwQRya4GA";

const BOLT12_EXAMPLE =
  "lno1qgsqvgnwgcg35z6ee2h3yczraddm72xrfua9uve2rlrm9deu7xyfzrc2q42xjurnyyfqys2zzcssx06thlxk00g0epvynxff5vj46p3en8hz8ax9uy4ckyyfuyet8eqg";

const PHOENIX_BOLT12_OFFER =
  "lno1zrxq8pjw7qjlm68mtp7e3yvxee4y5xrgjhhyf2fxhlphpckrvevh50u0qgdp960mnlm0lj7klh8djf0s6uxn65pw53k6qjj0lumssvuyj773sqsrq2358xsr57yjq2v3dwev8thg3vtpvy92k7r0nmnp7vzjvzqrw4qsqvmzcu8q9d44de9hme3zn4chjsmuqr9hsx79v8xc7ngp0tz6vjx44d5znmt5l8ertl3yk5a3pk77vmsm2hkyqfcv34a2sunzmjz0w8amytk7uh4hv74wm7va6tlwx26g0dq64z3czqqs5qdgvkad0p7slurqtg2cskujk5";

function silentPaymentAddress(): string {
  const scan = secp256k1.getPublicKey(secp256k1.utils.randomSecretKey(), true);
  const spend = secp256k1.getPublicKey(secp256k1.utils.randomSecretKey(), true);
  const payload = new Uint8Array(66);
  payload.set(scan, 0);
  payload.set(spend, 33);
  return bech32m.encode("sp", [0, ...bech32m.toWords(payload)], 1023);
}

describe("Lightning Address", () => {
  it("accepts a well-formed address", () => {
    expect(validateLightningAddress("you@example.com").ok).toBe(true);
  });
  it("rejects malformed values", () => {
    expect(validateLightningAddress("not-an-address").ok).toBe(false);
    expect(validateLightningAddress("bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh").ok).toBe(false);
  });

  it("explains common mistakes", () => {
    const lnurl = validateLightningAddress("lnurl1abc");
    expect(lnurl.ok).toBe(false);
    if (!lnurl.ok) expect(lnurl.error).toContain("LNURL");

    const prefixed = validateLightningAddress("lightning:user@example.com");
    expect(prefixed.ok).toBe(false);
    if (!prefixed.ok) expect(prefixed.error).toContain("lightning:");

    const uppercase = validateLightningAddress("User@example.com");
    expect(uppercase.ok).toBe(false);
    if (!uppercase.ok) expect(uppercase.error.toLowerCase()).toContain("lowercase");
  });
});

describe("BOLT 12", () => {
  it("accepts a decoded offer", () => {
    expect(validateBolt12Offer(BOLT12_EXAMPLE).ok).toBe(true);
  });
  it("accepts a Phoenix offer that uses blinded paths", () => {
    expect(validateBolt12Offer(PHOENIX_BOLT12_OFFER).ok).toBe(true);
  });
  it("rejects invoices and random strings", () => {
    expect(validateBolt12Offer("lnbc1something").ok).toBe(false);
    expect(validateBolt12Offer("hello").ok).toBe(false);
  });
});

describe("BIP 353 human-readable address", () => {
  it("accepts ₿user@domain without calling it a Lightning Address", () => {
    expect(validateBip353Address("₿you@example.com").ok).toBe(true);
    const bad = validateBip353Address("nope");
    expect(bad.ok).toBe(false);
    if (bad.ok) return;
    expect(bad.error.toLowerCase()).not.toContain("lightning");
  });

  it("requires a resolved offer when a BIP 353 address is set", () => {
    const missingOffer = validateBolt12Setup("you@example.com", "");
    expect(missingOffer.bolt12Bip353Address).toBeTruthy();

    const withOffer = validateBolt12Setup("you@example.com", BOLT12_EXAMPLE);
    expect(withOffer).toEqual({});

    const rawOnly = validateBolt12Setup("", BOLT12_EXAMPLE);
    expect(rawOnly).toEqual({});
  });

  it("maps BIP 353 drafts to content and back", () => {
    const draft = emptyDraft();
    draft.bolt12Enabled = true;
    draft.bolt12Bip353Address = "₿You@Example.com";
    draft.bolt12Offer = BOLT12_EXAMPLE;
    const content = draftToContent(draft);
    expect(content.bolt12Bip353Address).toBe("You@example.com");
    expect(content.bolt12Offer).toBe(BOLT12_EXAMPLE);
    expect(validatePageContent({
      ...content,
      slug: "demo",
      title: "Demo",
      intro: "Intro",
    })).toEqual({});

    const roundTrip = pageToDraft(content);
    expect(roundTrip.bolt12Enabled).toBe(true);
    expect(roundTrip.bolt12Bip353Address).toBe("You@example.com");
    expect(roundTrip.bolt12Offer).toBe(BOLT12_EXAMPLE);
    expect(roundTrip.lightningEnabled).toBe(false);
  });

  it("preserves Lightning from legacy drafts that omit lightningEnabled", () => {
    const legacy = {
      ...emptyDraft(),
      lightningAddress: "you@example.com",
      bolt12Enabled: true,
      bolt12Offer: BOLT12_EXAMPLE,
    };
    delete (legacy as { lightningEnabled?: boolean }).lightningEnabled;

    const content = draftToContent(legacy as ReturnType<typeof emptyDraft>);
    expect(content.lightningAddress).toBe("you@example.com");
    expect(content.bolt12Offer).toBe(BOLT12_EXAMPLE);

    const cleared = draftToContent({
      ...emptyDraft(),
      lightningEnabled: false,
      lightningAddress: "you@example.com",
      bolt12Enabled: true,
      bolt12Offer: BOLT12_EXAMPLE,
    });
    expect(cleared.lightningAddress).toBe("");
  });
});

describe("validatePageContent accent color", () => {
  it("rejects values outside the fixed palette", () => {
    const errors = validatePageContent({
      slug: "demo",
      title: "Demo",
      intro: "Intro",
      links: [],
      accentColor: "neon" as "orange",
      showPaymentMethodDetails: true,
      lightningAddress: "you@example.com",
      bolt12Offer: null,
      bolt12Bip353Address: null,
      silentPaymentAddress: null,
      bip47Paynym: null,
      bip47PaymentCode: null,
    });
    expect(errors.accentColor).toBeTruthy();
  });

  it("accepts palette keys", () => {
    const errors = validatePageContent({
      slug: "demo",
      title: "Demo",
      intro: "Intro",
      links: [],
      accentColor: "teal",
      showPaymentMethodDetails: true,
      lightningAddress: "you@example.com",
      bolt12Offer: null,
      bolt12Bip353Address: null,
      silentPaymentAddress: null,
      bip47Paynym: null,
      bip47PaymentCode: null,
    });
    expect(errors.accentColor).toBeUndefined();
  });
});

describe("validatePageContent payment methods", () => {
  it("requires at least one payment method", () => {
    const errors = validatePageContent({
      slug: "demo",
      title: "Demo",
      intro: "Intro",
      links: [],
      accentColor: "orange",
      lightningAddress: "",
      bolt12Offer: null,
      bolt12Bip353Address: null,
      silentPaymentAddress: null,
      bip47Paynym: null,
      bip47PaymentCode: null,
      showPaymentMethodDetails: true,
    });
    expect(errors.paymentMethods).toBeTruthy();
  });

  it("allows a BOLT 12-only page", () => {
    expect(
      validatePageContent({
        slug: "demo",
        title: "Demo",
        intro: "Intro",
        links: [],
        accentColor: "orange",
        lightningAddress: "",
        bolt12Offer: BOLT12_EXAMPLE,
        bolt12Bip353Address: null,
        silentPaymentAddress: null,
        bip47Paynym: null,
        bip47PaymentCode: null,
        showPaymentMethodDetails: true,
      })
    ).toEqual({});
  });
});

describe("Silent Payments", () => {
  it("accepts a mainnet BIP352 address", () => {
    expect(validateSilentPaymentAddress(silentPaymentAddress()).ok).toBe(true);
  });
  it("rejects traditional Bitcoin addresses", () => {
    expect(validateSilentPaymentAddress("bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh").ok).toBe(false);
    expect(validateSilentPaymentAddress("1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa").ok).toBe(false);
    expect(validateSilentPaymentAddress("tsp1qqtest").ok).toBe(false);
  });

  it("calls out testnet silent payment addresses", () => {
    const result = validateSilentPaymentAddress("tsp1qqtest");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("testnet");
  });
});

describe("validateDraftPaymentMethods", () => {
  it("requires a value when Lightning is enabled", () => {
    const draft = emptyDraft();
    draft.lightningEnabled = true;
    draft.bolt12Enabled = true;
    draft.bolt12Offer = BOLT12_EXAMPLE;
    const errors = validateDraftPaymentMethods(draft);
    expect(errors.lightningAddress).toBeTruthy();
  });
});

describe("clearFieldErrorsForDraftKey", () => {
  it("clears the Lightning Address error when that field is edited", () => {
    const errors = {
      lightningAddress: "Enter a Lightning Address like you@example.com.",
      silentPaymentAddress: "Enter a Silent Payment address.",
    };
    expect(clearFieldErrorsForDraftKey(errors, "lightningAddress")).toEqual({
      silentPaymentAddress: "Enter a Silent Payment address.",
    });
  });

  it("clears payment-method section errors when a method is enabled", () => {
    const errors = {
      paymentMethods: "Add at least one payment method before continuing.",
      lightningAddress: "Enter a Lightning Address like you@example.com.",
    };
    expect(clearFieldErrorsForDraftKey(errors, "lightningEnabled")).toEqual({});
  });

  it("clears coupled BOLT12 address and offer errors together", () => {
    const errors = {
      bolt12Bip353Address: "Enter a human-readable address.",
      bolt12Offer: "Paste a BOLT12 offer.",
      bip47Paynym: "Enter a PayNym.",
    };
    expect(clearFieldErrorsForDraftKey(errors, "bolt12Offer")).toEqual({
      bip47Paynym: "Enter a PayNym.",
    });
    expect(clearFieldErrorsForDraftKey(errors, "bolt12Bip353Address")).toEqual({
      bip47Paynym: "Enter a PayNym.",
    });
  });

  it("clears coupled BIP47 paynym and payment-code errors together", () => {
    const errors = {
      bip47Paynym: "Enter a PayNym.",
      bip47PaymentCode: "Paste a payment code.",
      lightningAddress: "Enter a Lightning Address.",
    };
    expect(clearFieldErrorsForDraftKey(errors, "bip47PaymentCode")).toEqual({
      lightningAddress: "Enter a Lightning Address.",
    });
  });

  it("clears only the edited link row field and keeps other row errors", () => {
    const previous = [
      { id: "a", label: "One", url: "bad" },
      { id: "b", label: "Two", url: "also-bad" },
    ];
    const next = [
      { ...previous[0], url: "https://example.com" },
      previous[1],
    ];
    const errors = {
      linkErrors: [
        { label: "Label one", url: "URL one" },
        { label: "Label two", url: "URL two" },
      ],
    };
    expect(
      clearFieldErrorsForDraftKey(errors, "links", previous, next)
    ).toEqual({
      linkErrors: [{ label: "Label one" }, { label: "Label two", url: "URL two" }],
    });
  });

  it("returns the same object when nothing to clear", () => {
    const errors = { title: "Add a page title." };
    expect(clearFieldErrorsForDraftKey(errors, "lightningAddress")).toBe(errors);
  });
});

describe("BIP47", () => {
  it("accepts a valid payment code", () => {
    expect(validateBip47PaymentCode(BIP47_EXAMPLE).ok).toBe(true);
  });
  it("rejects traditional addresses", () => {
    expect(validateBip47PaymentCode("bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh").ok).toBe(false);
  });

  it("accepts lightweight PayNym syntax", () => {
    expect(validatePaynym("+example123").ok).toBe(true);
    expect(validatePaynym("missingplus").ok).toBe(false);
  });

  it("treats PayNym-only setup as incomplete", () => {
    const errors = validateBip47Setup("+example123", "", "");
    expect(errors.bip47Paynym).toBeTruthy();

    const pageErrors = validatePageContent({
      slug: "demo",
      title: "Demo",
      intro: "Intro",
      links: [],
      accentColor: "orange",
      lightningAddress: "",
      bolt12Offer: null,
      bolt12Bip353Address: null,
      silentPaymentAddress: null,
      bip47Paynym: "+example123",
      bip47PaymentCode: null,
      showPaymentMethodDetails: true,
    });
    expect(pageErrors.bip47Paynym || pageErrors.paymentMethods).toBeTruthy();
  });

  it("allows raw payment code without PayNym", () => {
    expect(validateBip47Setup("", BIP47_EXAMPLE, "")).toEqual({});
  });

  it("requires the PayNym to match the resolved pairing", () => {
    const stale = validateBip47Setup("+newnym", BIP47_EXAMPLE, "+oldnym");
    expect(stale.bip47Paynym).toBeTruthy();
    expect(validateBip47Setup("+oldnym", BIP47_EXAMPLE, "+oldnym")).toEqual({});
  });

  it("does not persist PayNym without a payment code or with a stale pair", () => {
    const paynymOnly = emptyDraft();
    paynymOnly.bip47Enabled = true;
    paynymOnly.bip47Paynym = "+example123";
    paynymOnly.bip47ResolvedPaynym = "+example123";
    expect(draftToContent(paynymOnly).bip47Paynym).toBeNull();
    expect(draftToContent(paynymOnly).bip47PaymentCode).toBeNull();

    const stale = emptyDraft();
    stale.bip47Enabled = true;
    stale.bip47Paynym = "+newnym";
    stale.bip47ResolvedPaynym = "+oldnym";
    stale.bip47PaymentCode = BIP47_EXAMPLE;
    const content = draftToContent(stale);
    expect(content.bip47PaymentCode).toBe(BIP47_EXAMPLE);
    expect(content.bip47Paynym).toBeNull();

    const matched = emptyDraft();
    matched.bip47Enabled = true;
    matched.bip47Paynym = "+example123";
    matched.bip47ResolvedPaynym = "+example123";
    matched.bip47PaymentCode = BIP47_EXAMPLE;
    expect(draftToContent(matched).bip47Paynym).toBe("+example123");
  });

  it("gates create continuation on a complete BIP47 setup", () => {
    const draft = emptyDraft();
    draft.bip47Enabled = true;
    draft.bip47Paynym = "+example123";
    draft.bip47ResolvedPaynym = "+example123";
    draft.bip47PaymentCode = BIP47_EXAMPLE;
    expect(isBip47SetupComplete(draft)).toBe(true);
    expect(canAdvanceCreateStep(1, draft)).toBe(true);

    draft.bip47Paynym = "+changed";
    expect(isBip47SetupComplete(draft)).toBe(false);
    expect(canAdvanceCreateStep(1, draft)).toBe(false);

    draft.bip47Paynym = "";
    draft.bip47ResolvedPaynym = "";
    expect(isBip47SetupComplete(draft)).toBe(true);
  });

  it("does not enable BIP47 from PayNym alone when loading a page", () => {
    const draft = pageToDraft({
      slug: "demo",
      title: "Demo",
      intro: "Intro",
      links: [],
      accentColor: "orange",
      lightningAddress: "",
      bolt12Offer: null,
      bolt12Bip353Address: null,
      silentPaymentAddress: null,
      bip47Paynym: "+example123",
      bip47PaymentCode: null,
      showPaymentMethodDetails: true,
    });
    expect(draft.bip47Enabled).toBe(false);
  });

  it("round-trips showPaymentMethodDetails and defaults missing drafts to true", () => {
    const draft = emptyDraft();
    draft.lightningEnabled = true;
    draft.lightningAddress = "you@example.com";
    draft.showPaymentMethodDetails = false;
    expect(draftToContent(draft).showPaymentMethodDetails).toBe(false);

    const legacy = {
      ...emptyDraft(),
      lightningEnabled: true,
      lightningAddress: "you@example.com",
    };
    delete (legacy as { showPaymentMethodDetails?: boolean }).showPaymentMethodDetails;
    expect(
      draftToContent(legacy as ReturnType<typeof emptyDraft>).showPaymentMethodDetails
    ).toBe(true);

    expect(
      pageToDraft({
        slug: "demo",
        title: "Demo",
        intro: "Intro",
        links: [],
      accentColor: "orange",
        lightningAddress: "you@example.com",
        bolt12Offer: null,
        bolt12Bip353Address: null,
        silentPaymentAddress: null,
        bip47Paynym: null,
        bip47PaymentCode: null,
        showPaymentMethodDetails: false,
      }).showPaymentMethodDetails
    ).toBe(false);
  });
});

describe("external URLs", () => {
  it("allows http and https only", () => {
    expect(validateExternalUrl("https://example.com").ok).toBe(true);
    expect(validateExternalUrl("http://example.com/path").ok).toBe(true);
    expect(validateExternalUrl("javascript:alert(1)").ok).toBe(false);
    expect(validateExternalUrl("data:text/html,hi").ok).toBe(false);
  });

  it("requires a URL when a link row is used", () => {
    expect(validateExternalUrl("").ok).toBe(false);
  });

  it("prepends https:// when no scheme is present", () => {
    expect(normalizeExternalUrl("www.db.com")).toBe("https://www.db.com");
    expect(normalizeExternalUrl(" db.com/path ")).toBe("https://db.com/path");
    expect(normalizeExternalUrl("example.com:8080")).toBe(
      "https://example.com:8080"
    );
    expect(validateExternalUrl("www.db.com").ok).toBe(true);
    expect(validateExternalUrl("db.com/path").ok).toBe(true);
  });

  it("keeps explicit http(s) schemes and still rejects others", () => {
    expect(normalizeExternalUrl("http://example.com")).toBe("http://example.com");
    expect(normalizeExternalUrl("https://example.com/a")).toBe(
      "https://example.com/a"
    );
    expect(normalizeExternalUrl("javascript:alert(1)")).toBe(
      "javascript:alert(1)"
    );
    expect(validateExternalUrl("ftp://example.com").ok).toBe(false);
    expect(validateExternalUrl("javascript:alert(1)").ok).toBe(false);
  });

  it("rejects text that is not a URL after normalizing", () => {
    expect(validateExternalUrl("hello world").ok).toBe(false);
  });

  it("normalizes link URLs when converting a draft for save", () => {
    const draft = emptyDraft();
    draft.title = "Title";
    draft.intro = "Intro text for the page.";
    draft.slug = "example-page";
    draft.lightningEnabled = true;
    draft.lightningAddress = "you@example.com";
    draft.links = [
      createDraftLink({ label: "Site", url: "www.db.com" }),
      createDraftLink({ label: "Docs", url: "http://example.com/docs" }),
    ];
    const content = draftToContent(draft);
    expect(content.links).toEqual([
      { label: "Site", url: "https://www.db.com" },
      { label: "Docs", url: "http://example.com/docs" },
    ]);
    expect(validatePageContent(content)).toEqual({});
  });

  it("normalizeDraftLinks updates only when needed", () => {
    const same = [{ id: "1", label: "A", url: "https://a.example" }];
    expect(normalizeDraftLinks(same)).toBe(same);
    const schemeless = [{ id: "2", label: "B", url: "b.example" }];
    expect(normalizeDraftLinks(schemeless)).toEqual([
      { id: "2", label: "B", url: "https://b.example" },
    ]);
  });
});

describe("link rows", () => {
  it("allows blank rows and requires both fields when used", () => {
    expect(validateLinkRow({ label: "", url: "" })).toBeNull();
    expect(validateLinkRow({ label: "Site", url: "" })?.url).toBeTruthy();
    expect(validateLinkRow({ label: "", url: "https://example.com" })?.label).toBeTruthy();
    expect(validateLinkRow({ label: "Site", url: "https://example.com" })).toBeNull();
    expect(validateLinkRow({ label: "Site", url: "www.db.com" })).toBeNull();
  });
});

describe("slugs", () => {
  it("enforces format and rejects slugs that shadow static second-path routes", () => {
    expect(slugFormatError("paulo")).toBeNull();
    expect(slugFormatError("bitcoin-research")).toBeNull();
    expect(slugFormatError("ab")).not.toBeNull();
    expect(slugFormatError("-abc")).not.toBeNull();
    expect(slugFormatError("abc-")).not.toBeNull();
    expect(slugFormatError("ab--c")).not.toBeNull();
    expect(slugFormatError("Create")).not.toBeNull();
    // First-path reserved names are fine as the human-readable slug segment.
    expect(slugFormatError("create")).toBeNull();
    expect(slugFormatError("visit")).toBeNull();
    expect(slugFormatError(EXAMPLE_PAGE_SLUG)).toBeNull();
    // `/{publicCode}/embed` is the legacy embed route, so slug "embed" is blocked.
    expect(slugFormatError("embed")).not.toBeNull();
  });
});

describe("canAdvanceCreateStep", () => {
  it("requires page information before continuing", () => {
    const draft = emptyDraft();
    expect(canAdvanceCreateStep(0, draft)).toBe(false);

    draft.title = "My page";
    expect(canAdvanceCreateStep(0, draft)).toBe(false);

    draft.intro = "Support my work.";
    expect(canAdvanceCreateStep(0, draft)).toBe(false);

    draft.slug = "my-page";
    expect(canAdvanceCreateStep(0, draft)).toBe(true);

    draft.links = [createDraftLink({ label: "Site", url: "" })];
    expect(canAdvanceCreateStep(0, draft)).toBe(false);

    draft.links = [createDraftLink({ label: "Site", url: "https://example.com" })];
    expect(canAdvanceCreateStep(0, draft)).toBe(true);
  });

  it("requires at least one complete payment method", () => {
    const draft = emptyDraft();
    expect(canAdvanceCreateStep(1, draft)).toBe(false);

    draft.lightningEnabled = true;
    expect(canAdvanceCreateStep(1, draft)).toBe(false);

    draft.lightningAddress = "you@example.com";
    expect(canAdvanceCreateStep(1, draft)).toBe(true);

    draft.lightningEnabled = false;
    draft.lightningAddress = "";
    draft.bolt12Enabled = true;
    expect(canAdvanceCreateStep(1, draft)).toBe(false);

    draft.bolt12Offer = BOLT12_EXAMPLE;
    expect(canAdvanceCreateStep(1, draft)).toBe(true);

    draft.bolt12Offer = "";
    draft.bolt12Bip353Address = "you@example.com";
    expect(canAdvanceCreateStep(1, draft)).toBe(false);

    draft.bolt12Offer = BOLT12_EXAMPLE;
    expect(canAdvanceCreateStep(1, draft)).toBe(true);
  });
});

describe("recognized link sites", () => {
  it("maps common domains and falls back to other", () => {
    expect(linkSiteFromUrl("https://github.com/alice")).toBe("github");
    expect(linkSiteFromUrl("https://www.instagram.com/alice")).toBe("instagram");
    expect(linkSiteFromUrl("https://x.com/alice")).toBe("x");
    expect(linkSiteFromUrl("https://twitter.com/alice")).toBe("x");
    expect(linkSiteFromUrl("https://twitch.tv/alice")).toBe("twitch");
    expect(linkSiteFromUrl("https://example.com")).toBe("other");
  });
});

describe("linkUrlLabel", () => {
  it("shows hostname plus path without query or trailing slash", () => {
    expect(linkUrlLabel("https://github.com/psacramento")).toBe(
      "github.com/psacramento"
    );
    expect(linkUrlLabel("https://www.example.com/path/")).toBe(
      "example.com/path"
    );
    expect(linkUrlLabel("https://example.com/?q=1#hash")).toBe("example.com");
  });

  it("falls back to the raw string when the URL cannot be parsed", () => {
    expect(linkUrlLabel("not a url")).toBe("not a url");
  });
});

describe("edit key derivations", () => {
  it("generates 256-bit keys and domain-separated hashes", () => {
    const key = generateEditKey();
    expect(key.startsWith("bdp_")).toBe(true);
    const verifier = editKeyVerifier(key);
    const identity = hallmarkIdentityFromEditKey(key);
    expect(verifier).toHaveLength(64);
    expect(identity).toHaveLength(64);
    expect(verifier).not.toBe(identity);
    expect(editKeyVerifier(key)).toBe(verifier);
  });
});

describe("admin password", () => {
  it("is compared against the configured secret and rejects other values", () => {
    const previous = process.env.ADMIN_PASSWORD;
    process.env.ADMIN_PASSWORD = "operator-secret";
    expect(verifyAdminPassword("operator-secret")).toBe(true);
    expect(verifyAdminPassword("wrong")).toBe(false);
    if (previous === undefined) delete process.env.ADMIN_PASSWORD;
    else process.env.ADMIN_PASSWORD = previous;
  });
});
