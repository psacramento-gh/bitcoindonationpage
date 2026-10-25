export type EmbedFormat = "web-component" | "iframe" | "link";

export type EmbedOptions = {
  includeTitle: boolean;
  includeDescription: boolean;
  includeLinks: boolean;
  includeViewFullPage: boolean;
};

export const DEFAULT_EMBED_OPTIONS: EmbedOptions = {
  includeTitle: false,
  includeDescription: false,
  includeLinks: false,
  includeViewFullPage: false,
};

export type EmbedPaymentMethodId =
  | "lightning"
  | "bolt12"
  | "silent"
  | "bip47";

export type EmbedPaymentMethod = {
  id: EmbedPaymentMethodId;
  /** Primary display / QR value (address, BIP353 display, offer, or payment code). */
  value: string;
  /** When set with a BIP 353 `value`, enables address / raw-offer tabs. */
  rawOffer?: string;
};

/** Label + URL only — never include verification state. */
export type EmbedLink = {
  label: string;
  url: string;
};

export type EmbedSnapshot = {
  v: 1;
  title?: string;
  description?: string;
  links?: EmbedLink[];
  viewFullPageUrl?: string;
  methods: EmbedPaymentMethod[];
  /**
   * When false, the web component omits the About accordion on every card.
   * Omitted or true keeps current behavior (show details). Older snapshots
   * without this field keep showing details.
   */
  showPaymentMethodDetails?: boolean;
  /**
   * Fixed accent palette key for primary buttons / accent text.
   * Omitted or unknown values fall back to orange in the renderer.
   */
  accentColor?: string;
  /** ISO timestamp of the creator's last explicit payment-details confirmation. */
  paymentDetailsConfirmedAt?: string;
  /**
   * ISO timestamp after which this static embed should hide payment identifiers.
   * Older snapshots without this field keep showing payments (cannot be recalled).
   */
  confirmationDueAt?: string;
};
