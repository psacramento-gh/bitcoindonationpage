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

function listenForHandoff(
  type: "visibilitychange" | "pagehide",
  listener: WalletOpenListener,
  add: boolean
) {
  // pagehide is fired at the Window and does not bubble. visibilitychange is
  // fired at the Document and does not bubble either.
  if (type === "pagehide") {
    if (add) window.addEventListener(type, listener);
    else window.removeEventListener(type, listener);
    return;
  }
  if (add) document.addEventListener(type, listener);
  else document.removeEventListener(type, listener);
}

function browserLightningUriOpener(): LightningUriOpener {
  return {
    assign: (uri) => window.location.assign(uri),
    setTimeout: (handler, timeoutMs) => window.setTimeout(handler, timeoutMs),
    clearTimeout: (id) => window.clearTimeout(id),
    addEventListener: (type, listener) => listenForHandoff(type, listener, true),
    removeEventListener: (type, listener) => listenForHandoff(type, listener, false),
    visibilityState: () => document.visibilityState,
  };
}

/**
 * Open a lightning: URI from a user click.
 * The page counts as opened only if it actually leaves (pagehide on window, or
 * still hidden when the timeout ends). A protocol prompt can blur the page while
 * leaving it visible, so blur alone shows the QR and Copy fallback.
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
      opener.removeEventListener("pagehide", onPageHide);
      resolve(result);
    };
    const onPageHide = () => finish("opened");
    timer = opener.setTimeout(() => {
      finish(opener.visibilityState() === "hidden" ? "opened" : "unhandled");
    }, timeoutMs);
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
