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
  };
  shortNote: string;
  strengths: string;
  limitations: string;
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
      desktop: "Alby Hub",
    },
    shortNote:
      "Easy and widely compatible. Privacy also depends on the Lightning Address provider you use.",
    strengths: "Human-readable and easy to share. Fast payments with very low fees.",
    limitations:
      "Payments can fail if the receiver does not have enough inbound Lightning liquidity. Usually depends on a domain or service provider.",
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
      desktop: "Alby Hub",
    },
    shortNote:
      "Reusable Lightning offers provide stronger privacy properties, but wallet compatibility is still more limited.",
    strengths:
      "Reusable Lightning payment method with strong privacy properties. Generates a fresh invoice for each payment.",
    limitations:
      "Payments can fail if the receiver does not have enough inbound Lightning liquidity.",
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
      desktop: "Sparrow",
    },
    shortNote:
      "A reusable on-chain identifier that allows supported wallets to derive a new destination for each payment.",
    strengths:
      "Reusable on-chain identifier that generates a unique destination for every payment. No interaction with the receiver is required.",
    limitations:
      "Receiving requires blockchain scanning, which can increase wallet resource requirements.",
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
      desktop: "Sparrow",
    },
    shortNote:
      "A reusable payment code designed to avoid publishing one static receiving address. Wallet compatibility is limited and initial use can require additional on-chain activity.",
    strengths:
      "Reusable payment code that generates unique addresses between sender and receiver.",
    limitations:
      "Requires an initial notification transaction, adding an extra on-chain transaction and fee.",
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
