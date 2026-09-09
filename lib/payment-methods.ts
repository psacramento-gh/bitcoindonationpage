export type PaymentMethodId =
  | "lightning"
  | "bolt12"
  | "silent"
  | "bip47";

export type NetworkKind = "Lightning" | "On-chain";

export type PaymentMethodCopy = {
  id: PaymentMethodId;
  name: string;
  network: NetworkKind;
  recommended?: boolean;
  privacy: 1 | 2 | 3 | 4;
  compatibility: 1 | 2 | 3 | 4;
  fees: string;
  speed: string;
  wallets: {
    mobile: string;
    desktop: string;
    mobileGuide: string;
    desktopGuide: string;
  };
  shortNote: string;
  expectedFormat: string;
  placeholder: string;
  inputLabel: string;
};

export const PAYMENT_METHODS: Record<PaymentMethodId, PaymentMethodCopy> = {
  lightning: {
    id: "lightning",
    name: "Lightning Address",
    network: "Lightning",
    recommended: true,
    privacy: 3,
    compatibility: 4,
    fees: "Very low",
    speed: "Instant",
    wallets: {
      mobile: "Wallet of Satoshi",
      mobileGuide: "https://support.walletofsatoshi.com/en/support/solutions/articles/36000485341-where-can-i-find-my-lightning-address-",
      desktopGuide: "https://guides.getalby.com/user-guide",
      desktop: "Alby Hub",
    },
    shortNote:
      "Easy and widely compatible. Privacy also depends on the Lightning Address provider you use.",
    expectedFormat: "name@example.com",
    placeholder: "you@example.com",
    inputLabel: "Lightning Address",
  },
  bolt12: {
    id: "bolt12",
    name: "BOLT 12 Offer",
    network: "Lightning",
    privacy: 4,
    compatibility: 2,
    fees: "Very low",
    speed: "Instant",
    wallets: {
      mobile: "Phoenix",
      mobileGuide: "https://phoenix.acinq.co/",
      desktopGuide: "https://guides.getalby.com/user-guide",
      desktop: "Alby Hub",
    },
    shortNote:
      "Reusable Lightning offers provide stronger privacy properties, but wallet compatibility is still more limited.",
    expectedFormat: "A BOLT 12 offer, usually starting with lno1",
    placeholder: "lno1...",
    inputLabel: "BOLT 12 Offer",
  },
  silent: {
    id: "silent",
    name: "Silent Payments",
    network: "On-chain",
    privacy: 4,
    compatibility: 2,
    fees: "Network fee",
    speed: "Confirmation-based",
    wallets: {
      mobile: "Cake Wallet",
      mobileGuide: "https://docs.cakewallet.com/",
      desktopGuide: "https://sparrowwallet.com/",
      desktop: "Sparrow",
    },
    shortNote:
      "A reusable on-chain identifier that allows supported wallets to derive a new destination for each payment.",
    expectedFormat: "A BIP352 Silent Payment address starting with sp1",
    placeholder: "sp1...",
    inputLabel: "Silent Payments address",
  },
  bip47: {
    id: "bip47",
    name: "BIP47 Payment Code",
    network: "On-chain",
    privacy: 4,
    compatibility: 1,
    fees: "Higher initially",
    speed: "Confirmation-based",
    wallets: {
      mobile: "BlueWallet",
      mobileGuide: "https://bluewallet.io/docs/bip47-paycodes/",
      desktopGuide: "https://sparrowwallet.com/docs/spending-privately.html",
      desktop: "Sparrow",
    },
    shortNote:
      "A reusable payment code designed to avoid publishing one static receiving address. Wallet compatibility is limited and initial use can require additional on-chain activity.",
    expectedFormat: "A BIP47 payment code, usually starting with PM8T",
    placeholder: "PM8T...",
    inputLabel: "BIP47 Payment Code",
  },
};

export const ORDERED_OPTIONAL_METHODS: PaymentMethodId[] = [
  "bolt12",
  "silent",
  "bip47",
];

