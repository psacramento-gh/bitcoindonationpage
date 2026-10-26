import { bech32m } from "@scure/base";
import { base58check } from "@scure/base";
import { sha256 } from "@noble/hashes/sha2.js";
import { secp256k1 } from "@noble/curves/secp256k1.js";
import { isAccentColorId } from "@/lib/accent-colors";
import { parseBip353Address, stripBip353Prefix } from "@/lib/bip353";
import { inspectBolt12Offer } from "@/lib/bolt12";
import {
  INTRO_MAX,
  LINK_LABEL_MAX,
  LINKS_MAX,
  TITLE_MAX,
} from "@/lib/constants";
import { isBlankLink, normalizeExternalUrl } from "@/lib/external-links";
import { parsePaynym } from "@/lib/paynym";
import { normalizeSlugInput, slugFormatError } from "@/lib/slugs";
import {
  isLightningEnabled,
  type DraftLink,
  type ExternalLink,
  type PageContent,
  type PageDraft,
} from "@/lib/types";

export { normalizeExternalUrl } from "@/lib/external-links";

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
    | "accentColor"
    | "paymentMethods"
    | "lightningAddress"
    | "bolt12Bip353Address"
    | "bolt12Offer"
    | "silentPaymentAddress"
    | "bip47Paynym"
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
  const lower = address.toLowerCase();
  if (lower.startsWith("lnurl1")) {
    return fail(
      "This looks like an LNURL, not a Lightning Address. Enter the address from your wallet as name@example.com."
    );
  }
  if (lower.startsWith("lightning:")) {
    return fail(
      "Remove the lightning: prefix and enter your Lightning Address as name@example.com."
    );
  }
  if (address !== lower && address.includes("@")) {
    return fail(
      "Lightning Addresses are usually lowercase. Try name@example.com instead."
    );
  }
  const parsed = parseLightningAddressFormat(address);
  if (!parsed.ok) return parsed;
  return ok();
}

export function parseLightningAddressFormat(
  value: string
): { ok: true; local: string; domain: string } | { ok: false; error: string } {
  const address = value.trim();
  const invalid = fail(
    "This does not look like a valid Lightning Address. Enter it in the format name@example.com."
  );
  if (!address) return invalid;
  if (address.length > 320) return invalid;
  const parts = address.split("@");
  if (parts.length !== 2) return invalid;
  const [name, domain] = parts;
  if (!/^[a-zA-Z0-9._+-]{1,64}$/.test(name)) return invalid;
  if (
    !/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(domain) ||
    domain.startsWith("-") ||
    domain.endsWith("-") ||
    domain.includes("..")
  ) {
    return invalid;
  }
  return { ok: true, local: name, domain };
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
  const lower = address.toLowerCase();
  if (lower.startsWith("tsp1")) {
    return fail(
      "This looks like a testnet Silent Payment address (tsp1). Enter a mainnet address starting with sp1."
    );
  }
  try {
    const decoded = bech32m.decode(lower, 1023);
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

export function validatePaynym(
  value: string
): { ok: true } | { ok: false; error: string } {
  const parsed = parsePaynym(value);
  if (!parsed.ok) return fail(parsed.error);
  return ok();
}

/**
 * BIP47 requires a valid payment code. PayNym alone is never sufficient.
 * When a PayNym is present, it must match the resolved pairing in the draft.
 */
export function validateBip47Setup(
  paynym: string | null | undefined,
  paymentCode: string | null | undefined,
  resolvedPaynym?: string | null | undefined
): Pick<FieldErrors, "bip47Paynym" | "bip47PaymentCode"> {
  const nym = paynym?.trim() ?? "";
  const code = paymentCode?.trim() ?? "";
  const resolved = resolvedPaynym?.trim() ?? "";
  const errors: Pick<FieldErrors, "bip47Paynym" | "bip47PaymentCode"> = {};

  if (nym) {
    const paynymResult = validatePaynym(nym);
    if (!paynymResult.ok) {
      errors.bip47Paynym = paynymResult.error;
      return errors;
    }
    if (!code) {
      errors.bip47Paynym =
        "Resolve this PayNym to find a BIP47 payment code, or paste the BIP47 payment code instead.";
      return errors;
    }
    const codeResult = validateBip47PaymentCode(code);
    if (!codeResult.ok) {
      errors.bip47PaymentCode = codeResult.error;
      return errors;
    }
    if (nym !== resolved) {
      errors.bip47Paynym =
        "Resolve this PayNym to find a BIP47 payment code, or paste the BIP47 payment code instead.";
    }
    return errors;
  }

  if (code) {
    const codeResult = validateBip47PaymentCode(code);
    if (!codeResult.ok) errors.bip47PaymentCode = codeResult.error;
    return errors;
  }

  return errors;
}

export function isBip47SetupComplete(draft: PageDraft): boolean {
  if (!draft.bip47Enabled) return true;
  const paynym = draft.bip47Paynym.trim();
  const code = draft.bip47PaymentCode.trim();
  if (!validateBip47PaymentCode(code).ok) return false;
  if (!paynym) return true;
  return (
    validatePaynym(paynym).ok && paynym === draft.bip47ResolvedPaynym.trim()
  );
}

export function normalizeDraftLinks<T extends { url: string }>(links: T[]): T[] {
  let changed = false;
  const next = links.map((link) => {
    const url = normalizeExternalUrl(link.url);
    if (url === link.url) return link;
    changed = true;
    return { ...link, url };
  });
  return changed ? next : links;
}

export function validateExternalUrl(
  value: string
): { ok: true } | { ok: false; error: string } {
  const url = normalizeExternalUrl(value);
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

export function validatePageContent(input: PageContent): FieldErrors {
  const errors: FieldErrors = {};
  const title = validateTitle(input.title);
  if (!title.ok) errors.title = title.error;
  const intro = validateIntro(input.intro);
  if (!intro.ok) errors.intro = intro.error;
  const linkResult = validateLinks(input.links);
  if (linkResult.links) errors.links = linkResult.links;
  if (linkResult.linkErrors) errors.linkErrors = linkResult.linkErrors;
  const slugError = slugFormatError(input.slug);
  if (slugError) errors.slug = slugError;
  if (!isAccentColorId(input.accentColor)) {
    errors.accentColor = "Choose an accent color from the available options.";
  }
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
  if (input.bip47PaymentCode || input.bip47Paynym) {
    Object.assign(
      errors,
      validateBip47Setup(
        input.bip47Paynym,
        input.bip47PaymentCode,
        // Persisted content only stores a matched pair; treat stored PayNym as resolved.
        input.bip47Paynym
      )
    );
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

export function validateCreateStep0(draft: PageDraft): FieldErrors {
  const nextErrors: FieldErrors = {};
  const title = validateTitle(draft.title);
  if (!title.ok) nextErrors.title = title.error;
  const intro = validateIntro(draft.intro);
  if (!intro.ok) nextErrors.intro = intro.error;
  const linkErrors: LinkFieldErrors[] = draft.links.map(
    (link) => validateLinkRow(link) ?? {}
  );
  if (linkErrors.some((row) => row.label || row.url)) {
    nextErrors.linkErrors = linkErrors;
  }
  const slugError = slugFormatError(normalizeSlugInput(draft.slug));
  if (slugError) nextErrors.slug = slugError;
  if (!isAccentColorId(draft.accentColor)) {
    nextErrors.accentColor = "Choose an accent color from the available options.";
  }
  if (draft.links.length > LINKS_MAX) {
    nextErrors.links = `You can add up to ${LINKS_MAX} links.`;
  }
  return nextErrors;
}

export function validateDraftPaymentMethods(draft: PageDraft): FieldErrors {
  const nextErrors: FieldErrors = {};
  const anyEnabled =
    isLightningEnabled(draft) ||
    draft.bolt12Enabled ||
    draft.silentEnabled ||
    draft.bip47Enabled;
  if (!anyEnabled) {
    nextErrors.paymentMethods =
      "Add at least one payment method before continuing.";
  }
  if (isLightningEnabled(draft)) {
    const lightning = validateLightningAddress(draft.lightningAddress);
    if (!lightning.ok) nextErrors.lightningAddress = lightning.error;
  }
  if (draft.bolt12Enabled) {
    Object.assign(
      nextErrors,
      validateBolt12Setup(draft.bolt12Bip353Address, draft.bolt12Offer)
    );
    if (!draft.bolt12Bip353Address.trim() && !draft.bolt12Offer.trim()) {
      nextErrors.bolt12Bip353Address =
        "Enter a human-readable address or paste a BOLT12 offer instead.";
    }
  }
  if (draft.silentEnabled) {
    const result = validateSilentPaymentAddress(draft.silentPaymentAddress);
    if (!result.ok) nextErrors.silentPaymentAddress = result.error;
  }
  if (draft.bip47Enabled) {
    Object.assign(
      nextErrors,
      validateBip47Setup(
        draft.bip47Paynym,
        draft.bip47PaymentCode,
        draft.bip47ResolvedPaynym
      )
    );
    if (!draft.bip47Paynym.trim() && !draft.bip47PaymentCode.trim()) {
      nextErrors.bip47Paynym =
        "Enter a PayNym or paste a BIP47 payment code instead.";
    }
  }
  return nextErrors;
}

export function mergeFieldErrors(...parts: FieldErrors[]): FieldErrors {
  return Object.assign({}, ...parts);
}

/** Draft keys whose edits should clear the matching field / section errors. */
const DRAFT_KEY_FIELD_ERRORS: {
  [K in keyof PageDraft]?: readonly (keyof FieldErrors)[];
} = {
  title: ["title"],
  intro: ["intro"],
  // links: handled specially so untouched rows keep their errors
  slug: ["slug"],
  accentColor: ["accentColor"],
  lightningEnabled: ["lightningAddress", "paymentMethods"],
  lightningAddress: ["lightningAddress"],
  bolt12Enabled: ["bolt12Bip353Address", "bolt12Offer", "paymentMethods"],
  // BIP353 + offer are coupled: resolving an address fills the offer and can
  // clear a prior "enter address or paste offer" address error.
  bolt12Bip353Address: ["bolt12Bip353Address", "bolt12Offer"],
  bolt12Offer: ["bolt12Offer", "bolt12Bip353Address"],
  silentEnabled: ["silentPaymentAddress", "paymentMethods"],
  silentPaymentAddress: ["silentPaymentAddress"],
  bip47Enabled: ["bip47Paynym", "bip47PaymentCode", "paymentMethods"],
  bip47Paynym: ["bip47Paynym", "bip47PaymentCode"],
  bip47ResolvedPaynym: ["bip47Paynym"],
  bip47PaymentCode: ["bip47PaymentCode", "bip47Paynym"],
};

function isDraftLinkArray(value: unknown): value is DraftLink[] {
  return Array.isArray(value);
}

/**
 * Remap link row errors by id and drop only errors for fields that changed.
 * Untouched invalid rows keep their messages until Continue / Save.
 */
function clearChangedLinkRowErrors(
  linkErrors: LinkFieldErrors[] | undefined,
  previous: DraftLink[],
  next: DraftLink[]
): { linkErrors?: LinkFieldErrors[]; changed: boolean } {
  if (!linkErrors?.length) {
    return { linkErrors, changed: false };
  }

  const previousById = new Map(
    previous.map((link, index) => [link.id, { link, index }] as const)
  );
  const remapped: LinkFieldErrors[] = next.map((link) => {
    const prior = previousById.get(link.id);
    if (!prior) return {};
    const priorErrors = linkErrors[prior.index] ?? {};
    const row: LinkFieldErrors = {};
    if (priorErrors.label && prior.link.label === link.label) {
      row.label = priorErrors.label;
    }
    if (priorErrors.url && prior.link.url === link.url) {
      row.url = priorErrors.url;
    }
    return row;
  });

  const hasAny = remapped.some((row) => Boolean(row.label || row.url));
  const nextLinkErrors = hasAny ? remapped : undefined;
  const sameLength = (nextLinkErrors?.length ?? 0) === linkErrors.length;
  const unchanged =
    Boolean(nextLinkErrors) === true &&
    sameLength &&
    (nextLinkErrors as LinkFieldErrors[]).every((row, index) => {
      const prior = linkErrors[index] ?? {};
      return row.label === prior.label && row.url === prior.url;
    });
  return { linkErrors: nextLinkErrors, changed: !unchanged };
}

/**
 * Drop field errors tied to a draft key the user just edited, so stale
 * messages do not linger until the next Continue / Save.
 *
 * For `links`, pass previous/next arrays so only edited rows (and fields)
 * lose their errors; other invalid rows stay marked.
 */
export function clearFieldErrorsForDraftKey(
  errors: FieldErrors,
  key: keyof PageDraft,
  previousValue?: PageDraft[keyof PageDraft],
  nextValue?: PageDraft[keyof PageDraft]
): FieldErrors {
  if (key === "links") {
    if (!isDraftLinkArray(previousValue) || !isDraftLinkArray(nextValue)) {
      return errors;
    }
    let changed = false;
    const next: FieldErrors = { ...errors };
    const linkResult = clearChangedLinkRowErrors(
      errors.linkErrors,
      previousValue,
      nextValue
    );
    if (linkResult.changed) {
      if (linkResult.linkErrors) next.linkErrors = linkResult.linkErrors;
      else delete next.linkErrors;
      changed = true;
    }
    if (next.links && nextValue.length <= LINKS_MAX) {
      delete next.links;
      changed = true;
    }
    return changed ? next : errors;
  }

  const keys = DRAFT_KEY_FIELD_ERRORS[key];
  if (!keys?.length) return errors;

  let changed = false;
  const next: FieldErrors = { ...errors };
  for (const errorKey of keys) {
    if (next[errorKey] !== undefined) {
      delete next[errorKey];
      changed = true;
    }
  }
  return changed ? next : errors;
}

export function firstInvalidCreateFieldId(
  step: 0 | 1,
  errors: FieldErrors,
  draft: PageDraft,
  idPrefix = "create"
): string | null {
  if (step === 0) {
    if (errors.title) return "title";
    if (errors.intro) return "intro";
    if (errors.linkErrors) {
      for (let index = 0; index < draft.links.length; index += 1) {
        const row = errors.linkErrors[index];
        if (!row) continue;
        if (row.label) return `link-label-${draft.links[index].id}`;
        if (row.url) return `link-url-${draft.links[index].id}`;
      }
    }
    if (errors.slug) return "slug";
    if (errors.accentColor) return "accent-color-blue";
    return null;
  }
  if (errors.paymentMethods) return `${idPrefix}-lightning`;
  if (errors.lightningAddress) return `${idPrefix}-lightning-address`;
  if (errors.bolt12Bip353Address) return `${idPrefix}-bolt12-bip353`;
  if (errors.bolt12Offer) return `${idPrefix}-bolt12-offer`;
  if (errors.silentPaymentAddress) return `${idPrefix}-silent-value`;
  if (errors.bip47Paynym) return `${idPrefix}-bip47-paynym`;
  if (errors.bip47PaymentCode) return `${idPrefix}-bip47-payment-code`;
  return null;
}

export function focusFieldById(id: string | null) {
  if (!id) return;
  window.requestAnimationFrame(() => {
    const element = document.getElementById(id);
    if (element instanceof HTMLElement) {
      element.focus();
      if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
        element.select?.();
      }
    }
  });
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
  if (errors.accentColor) return errors.accentColor;
  if (errors.paymentMethods) return errors.paymentMethods;
  if (errors.lightningAddress) return errors.lightningAddress;
  if (errors.bolt12Bip353Address) return errors.bolt12Bip353Address;
  if (errors.bolt12Offer) return errors.bolt12Offer;
  if (errors.silentPaymentAddress) return errors.silentPaymentAddress;
  if (errors.bip47Paynym) return errors.bip47Paynym;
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
  if (draft.bip47Enabled && !isBip47SetupComplete(draft)) {
    return false;
  }
  return true;
}
