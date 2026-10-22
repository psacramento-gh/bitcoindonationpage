export type PaymentMethodId =
  | "lightning"
  | "bolt12"
  | "silent"
  | "bip47";

export type NetworkKind = "Lightning" | "On-chain";

export type RecommendedVideo = {
  id: string;
  title: string;
  /** Display duration, e.g. "15:21" or "1:06:46". */
  duration: string;
  /** Optional start offset in seconds (appended as `t=` on the watch URL). */
  startSeconds?: number;
};

export type PaymentMethodCopy = {
  id: PaymentMethodId;
  name: string;
  network: NetworkKind;
  recommended?: boolean;
  privacy: 1 | 2 | 3 | 4;
  compatibility: 1 | 2 | 3 | 4;
  fees: string;
  speed: string;
  recommendedVideo: RecommendedVideo;
  strengths: string;
  limitations: string;
  expectedFormat: string;
  placeholder: string;
  inputLabel: string;
};

export function recommendedVideoHref(video: RecommendedVideo): string {
  const url = new URL(`https://www.youtube.com/watch?v=${video.id}`);
  if (video.startSeconds != null && video.startSeconds > 0) {
    url.searchParams.set("t", `${video.startSeconds}s`);
  }
  return url.toString();
}

export const PAYMENT_METHODS: Record<PaymentMethodId, PaymentMethodCopy> = {
  lightning: {
    id: "lightning",
    name: "Lightning Address",
    network: "Lightning",
    privacy: 3,
    compatibility: 4,
    fees: "Very low",
    speed: "Instant",
    recommendedVideo: {
      id: "3yQUhHdjNuc",
      title:
        "Wallet of Satoshi Made Simple: Send Bitcoin Fast, Even If You’re New!",
      duration: "1:06:46",
    },
    strengths: "Human-readable and easy to share. Fast payments with very low fees.",
    limitations:
      "Payments can fail if the receiver does not have enough inbound Lightning liquidity. Usually depends on a domain or service provider.",
    expectedFormat: "name@example.com",
    placeholder: "you@example.com",
    inputLabel: "Lightning Address",
  },
  bolt12: {
    id: "bolt12",
    name: "Human Readable Address (BIP353)",
    network: "Lightning",
    privacy: 4,
    compatibility: 2,
    fees: "Very low",
    speed: "Instant",
    recommendedVideo: {
      id: "TpwnoPUyumA",
      title:
        "Phoenix BITCOIN Wallet: Lightning Self Custody MADE EASY! FULL TUTORIAL 2025",
      duration: "1:09:17",
    },
    strengths:
      "Reusable Lightning payment method with strong privacy properties. Can be shared as a BIP 353 human-readable address or a raw offer. Generates a fresh invoice for each payment.",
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
    recommendedVideo: {
      id: "QAGUyK9ArUQ",
      title:
        "Bitcoin Silent Payments: Sparrow, BlueWallet & Cake Wallet Tutorial",
      duration: "15:21",
    },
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
    name: "PayNym (BIP47)",
    network: "On-chain",
    privacy: 4,
    compatibility: 1,
    fees: "Higher initially",
    speed: "Confirmation-based",
    recommendedVideo: {
      id: "ppZ9cPvGTVU",
      title:
        "Unlock Sparrow Bitcoin Wallet’s Hidden Power: Advanced Features Tutorial",
      duration: "1:08:30",
      startSeconds: 2645,
    },
    strengths:
      "Reusable payment code that generates unique addresses between sender and receiver. Can be shared as a PayNym or a raw BIP47 payment code.",
    limitations:
      "Requires an initial notification transaction, adding an extra on-chain transaction and fee.",
    expectedFormat: "A PayNym like +example123, or a BIP47 payment code starting with PM8T",
    placeholder: "PM8T...",
    inputLabel: "BIP47 payment code",
  },
};

export const ORDERED_OPTIONAL_METHODS: PaymentMethodId[] = [
  "bolt12",
  "silent",
  "bip47",
];
