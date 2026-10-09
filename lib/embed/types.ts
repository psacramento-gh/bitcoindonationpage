export type EmbedFormat = "web-component" | "iframe" | "link";

export type EmbedOptions = {
  /** Hallmark visual identity (product "avatar"). */
  includeAvatar: boolean;
  includeTitle: boolean;
  includeDescription: boolean;
  includeLinks: boolean;
  includeViewFullPage: boolean;
};

export const DEFAULT_EMBED_OPTIONS: EmbedOptions = {
  includeAvatar: false,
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
  hallmarkIdentity?: string;
  title?: string;
  description?: string;
  links?: EmbedLink[];
  viewFullPageUrl?: string;
  methods: EmbedPaymentMethod[];
};
