import { bech32 } from "@scure/base";
import type { PaymentMethodId } from "@/lib/payment-methods";

export function paymentUri(method: PaymentMethodId, value: string): string | null {
  if (method === "lightning") {
    const parts = value.trim().split("@");
    if (parts.length !== 2) return null;
    const [name, domain] = parts;
    if (!/^[a-zA-Z0-9._+-]{1,64}$/.test(name) || !/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(domain)) return null;
    // LNURL encoding gives wallets a concrete pay endpoint without making
    // the browser contact the recipient's provider.
    const endpoint = `https://${domain.toLowerCase()}/.well-known/lnurlp/${encodeURIComponent(name)}`;
    return `lightning:${bech32.encode("lnurl", bech32.toWords(new TextEncoder().encode(endpoint)), 2000)}`;
  }
  if (method === "bolt12") {
    const offer = value.trim().replace(/\+\s*/g, "").toLowerCase();
    return /^lno1[023456789acdefghjklmnpqrstuvwxyz]+$/.test(offer) ? `lightning:${offer}` : null;
  }
  // On-chain methods keep copy/QR until a supported wallet handoff is defined.
  return null;
}
