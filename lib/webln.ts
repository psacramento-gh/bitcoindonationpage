export type WebLnLnurlResult = {
  status?: string;
  reason?: string;
};

export type WebLnProvider = {
  enable: () => Promise<void>;
  lnurl?: (lnurlOrLightningAddress: string) => Promise<WebLnLnurlResult | void>;
};

declare global {
  interface Window {
    webln?: WebLnProvider;
  }
}

export function getWebLnProvider(
  webln: WebLnProvider | undefined = typeof window === "undefined" ? undefined : window.webln
): WebLnProvider | undefined {
  return webln;
}

export function canPayLightningAddressWithWebLn(
  webln: WebLnProvider | undefined
): webln is WebLnProvider & { lnurl: NonNullable<WebLnProvider["lnurl"]> } {
  return typeof webln?.enable === "function" && typeof webln.lnurl === "function";
}

export function isWebLnUserCancellation(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? "");
  return /user rejected|user denied|cancelled|canceled|denied by user/i.test(message);
}

/**
 * Pay a Lightning Address through the donor's browser wallet.
 *
 * Uses WebLN `lnurl()` so the wallet talks to the recipient's LNURL server.
 * This site must not fetch invoices, proxy LNURL, or inspect preimages.
 * A resolved `lnurl()` promise is not proof that the donor paid.
 */
export async function payLightningAddressWithWebLn(
  lightningAddress: string,
  webln: WebLnProvider | undefined = getWebLnProvider()
): Promise<void> {
  if (!canPayLightningAddressWithWebLn(webln)) {
    throw new Error("This browser wallet cannot pay a Lightning Address through WebLN.");
  }

  await webln.enable();
  const result = await webln.lnurl(lightningAddress.trim());
  if (result && result.status === "ERROR") {
    throw new Error(result.reason || "The wallet could not complete the request.");
  }
}
