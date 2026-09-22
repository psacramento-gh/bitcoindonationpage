import { bech32 } from "@scure/base";
import { validateLightningAddress } from "@/lib/validation";

const LNURL_BECH32_LIMIT = 1023;

/**
 * Lightning Address pay endpoint, per LUD-16.
 * `alice@example.com` becomes `https://example.com/.well-known/lnurlp/alice`.
 * This site must not request the URL. The donor's wallet does that.
 */
export function lightningAddressPayUrl(lightningAddress: string): string | null {
  if (!validateLightningAddress(lightningAddress).ok) return null;
  const [name, domain] = lightningAddress.trim().split("@");
  const user = encodeURIComponent(name.toLowerCase());
  const host = domain.toLowerCase();
  return `https://${host}/.well-known/lnurlp/${user}`;
}

/** Bech32-encode an HTTPS LNURL-pay URL with the `lnurl` human-readable part. */
export function encodeLnurl(url: string): string {
  const bytes = new TextEncoder().encode(url);
  return bech32.encode("lnurl", bech32.toWords(bytes), LNURL_BECH32_LIMIT);
}

/**
 * `lightning:` URI for an installed wallet. The bech32 payload is uppercase.
 * Returns null when the identifier is not a Lightning Address.
 */
export function lightningWalletUri(lightningAddress: string): string | null {
  const url = lightningAddressPayUrl(lightningAddress);
  if (!url) return null;
  return `lightning:${encodeLnurl(url).toUpperCase()}`;
}
