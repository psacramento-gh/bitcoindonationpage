import { lightningWalletUri } from "@/lib/lightning-address";
import { validateLightningAddress } from "@/lib/validation";
import {
  canPayLightningAddressWithWebLn,
  getWebLnProvider,
  isWebLnUserCancellation,
  payLightningAddressWithWebLn,
  type WebLnProvider,
} from "@/lib/webln";

export const WALLET_OPEN_TIMEOUT_MS = 1500;

export type WalletHandoffPlan =
  | { kind: "webln" }
  | { kind: "lnurl"; uri: string }
  | { kind: "invalid" };

export type WalletHandoffResult =
  | { status: "opened" }
  | { status: "cancelled" }
  | { status: "wallet-error" }
  | { status: "unavailable" };

type WalletOpenListener = () => void;

export type LightningUriOpener = {
  assign: (uri: string) => void;
  setTimeout: (handler: () => void, timeoutMs: number) => number;
  clearTimeout: (id: number) => void;
  addEventListener: (type: "visibilitychange" | "pagehide", listener: WalletOpenListener) => void;
  removeEventListener: (type: "visibilitychange" | "pagehide", listener: WalletOpenListener) => void;
  visibilityState: () => "visible" | "hidden" | string;
  hasFocus: () => boolean;
};

export function planLightningWalletHandoff(
  lightningAddress: string,
  webln: WebLnProvider | undefined
): WalletHandoffPlan {
  if (!validateLightningAddress(lightningAddress).ok) return { kind: "invalid" };
  if (canPayLightningAddressWithWebLn(webln)) return { kind: "webln" };
  const uri = lightningWalletUri(lightningAddress);
  if (!uri) return { kind: "invalid" };
  return { kind: "lnurl", uri };
}

function browserLightningUriOpener(): LightningUriOpener {
  return {
    assign: (uri) => window.location.assign(uri),
    setTimeout: (handler, timeoutMs) => window.setTimeout(handler, timeoutMs),
    clearTimeout: (id) => window.clearTimeout(id),
    addEventListener: (type, listener) => {
      document.addEventListener(type, listener);
    },
    removeEventListener: (type, listener) => {
      document.removeEventListener(type, listener);
    },
    visibilityState: () => document.visibilityState,
    hasFocus: () => document.hasFocus(),
  };
}

/**
 * Open a lightning: URI from a user click.
 * Leaving the page counts as opened. A protocol prompt often only blurs the
 * page; if focus returns before the timeout, the handoff is treated as unhandled
 * so the donor can use the QR code or copy the address.
 */
export function openLightningWalletUri(
  uri: string,
  opener: LightningUriOpener = browserLightningUriOpener(),
  timeoutMs = WALLET_OPEN_TIMEOUT_MS
): Promise<"opened" | "unhandled"> {
  return new Promise((resolve) => {
    let settled = false;
    let timer = 0;
    const finish = (result: "opened" | "unhandled") => {
      if (settled) return;
      settled = true;
      opener.clearTimeout(timer);
      opener.removeEventListener("visibilitychange", onVisibility);
      opener.removeEventListener("pagehide", onPageHide);
      resolve(result);
    };
    const onVisibility = () => {
      if (opener.visibilityState() === "hidden") finish("opened");
    };
    const onPageHide = () => finish("opened");
    timer = opener.setTimeout(() => {
      const stillAway = opener.visibilityState() === "hidden" || !opener.hasFocus();
      finish(stillAway ? "opened" : "unhandled");
    }, timeoutMs);
    opener.addEventListener("visibilitychange", onVisibility);
    opener.addEventListener("pagehide", onPageHide);
    opener.assign(uri);
  });
}

/**
 * Hand a Lightning Address to the donor's wallet.
 * WebLN is preferred. Otherwise the LNURL-pay target is opened as a lightning: URI.
 * This site does not choose an amount, request an invoice, or record a payment.
 * A resolved handoff is not proof that the donor paid.
 */
export async function handoffLightningPayment(
  lightningAddress: string,
  webln: WebLnProvider | undefined = getWebLnProvider(),
  openUri: (uri: string) => Promise<"opened" | "unhandled"> = openLightningWalletUri
): Promise<WalletHandoffResult> {
  const plan = planLightningWalletHandoff(lightningAddress, webln);
  if (plan.kind === "invalid") return { status: "unavailable" };
  if (plan.kind === "webln") {
    try {
      await payLightningAddressWithWebLn(lightningAddress, webln);
      return { status: "opened" };
    } catch (error) {
      if (isWebLnUserCancellation(error)) return { status: "cancelled" };
      return { status: "wallet-error" };
    }
  }
  const opened = await openUri(plan.uri);
  return opened === "opened" ? { status: "opened" } : { status: "unavailable" };
}
