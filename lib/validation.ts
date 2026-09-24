import { bech32m } from "@scure/base";
import { base58check } from "@scure/base";
import { sha256 } from "@noble/hashes/sha2.js";
import { secp256k1 } from "@noble/curves/secp256k1.js";
import { parseBip353Address, stripBip353Prefix } from "@/lib/bip353";
import { inspectBolt12Offer } from "@/lib/bolt12";
import {
  INTRO_MAX,
  LINK_LABEL_MAX,
  LINKS_MAX,
  TITLE_MAX,
} from "@/lib/constants";
import { isBlankLink } from "@/lib/external-links";
import { normalizeSlugInput, slugFormatError } from "@/lib/slugs";
import { isLightningEnabled, type ExternalLink, type PageContent, type PageDraft } from "@/lib/types";

export type LinkFieldErrors = {
  label?: string;
  url?: string;
};

export type FieldErrors = Partial<
  Record<
    | "title"
    | "intro"
    | "links"
    | "slug"
    | "paymentMethods"
    | "lightningAddress"
    | "bolt12Bip353Address"
    | "bolt12Offer"
    | "silentPaymentAddress"
    | "bip47PaymentCode",
    string
  >
> & {
  linkErrors?: LinkFieldErrors[];
};

const b58check = base58check(sha256);

function fail(message: string): { ok: false; error: string } {
  return { ok: false, error: message };
}

function ok(): { ok: true } {
  return { ok: true };
}

export function validateLightningAddress(value: string): { ok: true } | { ok: false; error: string } {
  const address = value.trim();
  if (!address) {
    return fail(
      "Enter your Lightning Address in the format name@example.com, as shown by your wallet."
    );
  }
  if (address.length > 320) {
    return fail(
      "This does not look like a valid Lightning Address. Enter it in the format name@example.com."
    );
  }
  const parts = address.split("@");
  if (parts.length !== 2) {
    return fail(
      "This does not look like a valid Lightning Address. Enter it in the format name@example.com."
    );
  }
  const [name, domain] = parts;
  if (!/^[a-zA-Z0-9._+-]{1,64}$/.test(name)) {
    return fail(
      "This does not look like a valid Lightning Address. Enter it in the format name@example.com."
    );
  }
  if (!/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(domain) || domain.startsWith("-") || domain.endsWith("-") || domain.includes("..")) {
    return fail(
      "This does not look like a valid Lightning Address. Enter it in the format name@example.com."
    );
  }
  return ok();
}

export function validateBolt12Offer(value: string): { ok: true } | { ok: false; error: string } {
  const failure = inspectBolt12Offer(value);
  if (!failure) return ok();
  if (failure === "empty") {
    return fail(
      "Enter the BOLT 12 Offer provided by your wallet. Offers are usually long strings that start with lno1."
    );
  }
  if (failure === "not-offer") {
    return fail(
      "This is not a BOLT 12 Offer. Enter the reusable offer from your wallet, which usually starts with lno1."
    );
  }
  return fail(
    "This does not look like a valid BOLT 12 Offer. Enter the reusable offer provided by your wallet."
  );
}

export function validateBip353Address(
  value: string
): { ok: true } | { ok: false; error: string } {
  const parsed = parseBip353Address(value);
  if (!parsed.ok) return fail(parsed.error);
  return ok();
}

/** BOLT12 requires either a BIP 353 address (with resolved offer) or a raw offer. */
export function validateBolt12Setup(
  bip353Address: string | null | undefined,
  offer: string | null | undefined
): Pick<FieldErrors, "bolt12Bip353Address" | "bolt12Offer"> {
  const address = bip353Address?.trim() ?? "";
  const bolt12Offer = offer?.trim() ?? "";
  const errors: Pick<FieldErrors, "bolt12Bip353Address" | "bolt12Offer"> = {};

  if (address) {
    const bip353 = validateBip353Address(address);
    if (!bip353.ok) {
      errors.bolt12Bip353Address = bip353.error;
      return errors;
    }
    const offerResult = validateBolt12Offer(bolt12Offer);
    if (!offerResult.ok) {
      errors.bolt12Bip353Address =
        "Resolve this address to find a BOLT12 offer, or paste a BOLT12 offer instead.";
      if (bolt12Offer) {
        errors.bolt12Offer = offerResult.error;
      }
    }
    return errors;
  }

  if (bolt12Offer) {
    const offerResult = validateBolt12Offer(bolt12Offer);
    if (!offerResult.ok) errors.bolt12Offer = offerResult.error;
    return errors;
  }

  return errors;
}

export function isBolt12SetupComplete(draft: PageDraft): boolean {
  if (!draft.bolt12Enabled) return true;
  const address = stripBip353Prefix(draft.bolt12Bip353Address);
  const offer = draft.bolt12Offer.trim();
  if (address) {
    return validateBip353Address(address).ok && validateBolt12Offer(offer).ok;
  }
  return validateBolt12Offer(offer).ok;
}

export function validateSilentPaymentAddress(
  value: string
): { ok: true } | { ok: false; error: string } {
  const address = value.trim();
  const message =
    "This does not look like a valid Silent Payment address. Enter the reusable Silent Payments address provided by your wallet.";
  if (!address) {
    return fail(message);
  }
  try {
    const decoded = bech32m.decode(address.toLowerCase(), 1023);
    if (decoded.prefix !== "sp") {
      return fail(message);
    }
    if (decoded.words.length < 1) {
      return fail(message);
    }
    const version = decoded.words[0];
    if (version !== 0) {
      return fail(message);
    }
    const payload = bech32m.fromWords(decoded.words.slice(1));
    if (payload.length !== 66) {
      return fail(message);
    }
    const scan = payload.slice(0, 33);
    const spend = payload.slice(33);
    if (scan[0] !== 2 && scan[0] !== 3) return fail(message);
    if (spend[0] !== 2 && spend[0] !== 3) return fail(message);
    if (!secp256k1.utils.isValidPublicKey(scan, true)) return fail(message);
    if (!secp256k1.utils.isValidPublicKey(spend, true)) return fail(message);
    return ok();
  } catch {
    return fail(message);
  }
}

export function validateBip47PaymentCode(
  value: string
): { ok: true } | { ok: false; error: string } {
  const code = value.trim();
  const message =
    "This does not look like a valid BIP47 payment code. Enter the reusable payment code provided by your wallet.";
  if (!code) {
    return fail(message);
  }
  try {
    const decoded = b58check.decode(code);
    if (decoded.length !== 81) {
      return fail(message);
    }
    if (decoded[0] !== 0x47) {
      return fail(message);
    }
    const payload = decoded.slice(1);
    const version = payload[0];
    if (version !== 0x01 && version !== 0x02) {
      return fail(message);
    }
    const sign = payload[2];
    if (sign !== 0x02 && sign !== 0x03) {
      return fail(message);
    }
    const pubkey = payload.slice(2, 35);
    if (!secp256k1.utils.isValidPublicKey(pubkey, true)) {
      return fail(message);
    }
    return ok();
  } catch {
    return fail(message);
  }
}

export function validateExternalUrl(
  value: string
): { ok: true } | { ok: false; error: string } {
  const url = value.trim();
  if (!url) return fail("Enter a URL for this link.");
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return fail("Enter a valid http:// or https:// URL.");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return fail("Only http:// and https:// URLs are allowed.");
  }
  if (!parsed.hostname) {
    return fail("Enter a valid http:// or https:// URL.");
  }
  return ok();
}

export function validateTitle(value: string): { ok: true } | { ok: false; error: string } {
  const title = value.trim();
  if (!title) return fail("Enter a page title.");
  if (title.length > TITLE_MAX) {
    return fail(`Keep the title to ${TITLE_MAX} characters or fewer.`);
  }
  return ok();
}

export function validateIntro(value: string): { ok: true } | { ok: false; error: string } {
  const intro = value.trim();
  if (!intro) return fail("Enter a short introduction.");
  if (intro.length > INTRO_MAX) {
    return fail(`Keep the introduction to ${INTRO_MAX} characters or fewer.`);
  }
  return ok();
}

export function validateLinkLabel(value: string): { ok: true } | { ok: false; error: string } {
  const label = value.trim();
  if (!label) {
    return fail("Add a short label for this link.");
  }
  if (label.length > LINK_LABEL_MAX) {
    return fail(`Keep the link label to ${LINK_LABEL_MAX} characters or fewer.`);
  }
  return ok();
}

export function validateLinkRow(
  link: Pick<ExternalLink, "label" | "url">
): LinkFieldErrors | null {
  if (isBlankLink(link)) return null;
  const errors: LinkFieldErrors = {};
  const label = validateLinkLabel(link.label);
  if (!label.ok) errors.label = label.error;
  const url = validateExternalUrl(link.url);
  if (!url.ok) errors.url = url.error;
  return Object.keys(errors).length ? errors : null;
}

export function validateLinks(
  links: ExternalLink[]
): { links?: string; linkErrors?: LinkFieldErrors[] } {
  if (links.length > LINKS_MAX) {
    return {
      links: `You can add up to ${LINKS_MAX} links.`,
    };
  }
  const linkErrors = links.map((link) => validateLinkRow(link) ?? {});
  const hasRowErrors = linkErrors.some((row) => row.label || row.url);
  if (!hasRowErrors) return {};
  return { linkErrors };
}

export function validatePageContent(
  input: PageContent,
  options?: { currentSlug?: string }
): FieldErrors {
  const errors: FieldErrors = {};
  const title = validateTitle(input.title);
  if (!title.ok) errors.title = title.error;
  const intro = validateIntro(input.intro);
  if (!intro.ok) errors.intro = intro.error;
  const linkResult = validateLinks(input.links);
  if (linkResult.links) errors.links = linkResult.links;
  if (linkResult.linkErrors) errors.linkErrors = linkResult.linkErrors;
  const slugError = slugFormatError(input.slug, { currentSlug: options?.currentSlug });
  if (slugError) errors.slug = slugError;
  if (input.lightningAddress.trim()) {
    const lightning = validateLightningAddress(input.lightningAddress);
    if (!lightning.ok) errors.lightningAddress = lightning.error;
  }
  if (input.bolt12Offer || input.bolt12Bip353Address) {
    Object.assign(
      errors,
      validateBolt12Setup(input.bolt12Bip353Address, input.bolt12Offer)
    );
  }
  if (input.silentPaymentAddress) {
    const silent = validateSilentPaymentAddress(input.silentPaymentAddress);
    if (!silent.ok) errors.silentPaymentAddress = silent.error;
  }
  if (input.bip47PaymentCode) {
    const bip47 = validateBip47PaymentCode(input.bip47PaymentCode);
    if (!bip47.ok) errors.bip47PaymentCode = bip47.error;
  }
  const hasPaymentMethod =
    Boolean(input.lightningAddress.trim()) ||
    Boolean(input.bolt12Offer || input.bolt12Bip353Address) ||
    Boolean(input.silentPaymentAddress) ||
    Boolean(input.bip47PaymentCode);
  if (!hasPaymentMethod) {
    errors.paymentMethods =
      "Add at least one payment method before publishing.";
  }
  return errors;
}

export function firstError(errors: FieldErrors): string | null {
  if (errors.title) return errors.title;
  if (errors.intro) return errors.intro;
  if (errors.links) return errors.links;
  if (errors.linkErrors) {
    for (const row of errors.linkErrors) {
      if (row.label) return row.label;
      if (row.url) return row.url;
    }
  }
  if (errors.slug) return errors.slug;
  if (errors.paymentMethods) return errors.paymentMethods;
  if (errors.lightningAddress) return errors.lightningAddress;
  if (errors.bolt12Bip353Address) return errors.bolt12Bip353Address;
  if (errors.bolt12Offer) return errors.bolt12Offer;
  if (errors.silentPaymentAddress) return errors.silentPaymentAddress;
  if (errors.bip47PaymentCode) return errors.bip47PaymentCode;
  return null;
}

export function canAdvanceCreateStep(step: 0 | 1, draft: PageDraft): boolean {
  if (step === 0) {
    if (!validateTitle(draft.title).ok) return false;
    if (!validateIntro(draft.intro).ok) return false;
    if (slugFormatError(normalizeSlugInput(draft.slug))) return false;
    if (draft.links.length > LINKS_MAX) return false;
    for (const link of draft.links) {
      if (validateLinkRow(link)) return false;
    }
    return true;
  }
  const anyEnabled =
    isLightningEnabled(draft) ||
    draft.bolt12Enabled ||
    draft.silentEnabled ||
    draft.bip47Enabled;
  if (!anyEnabled) return false;
  if (isLightningEnabled(draft) && !validateLightningAddress(draft.lightningAddress).ok) {
    return false;
  }
  if (draft.bolt12Enabled && !isBolt12SetupComplete(draft)) return false;
  if (draft.silentEnabled && !validateSilentPaymentAddress(draft.silentPaymentAddress).ok) {
    return false;
  }
  if (draft.bip47Enabled && !validateBip47PaymentCode(draft.bip47PaymentCode).ok) {
    return false;
  }
  return true;
}
