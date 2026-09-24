import { describe, expect, it } from "vitest";
import {
  concatenateTxtData,
  dnsNameForBip353,
  extractBolt12OfferFromBitcoinUri,
  formatBip353Display,
  offerFromBitcoinPaymentTxtRecords,
  parseBip353Address,
  resolveBip353Bolt12Offer,
  stripBip353Prefix,
} from "@/lib/bip353";

const BOLT12_EXAMPLE =
  "lno1qgsqvgnwgcg35z6ee2h3yczraddm72xrfua9uve2rlrm9deu7xyfzrc2q42xjurnyyfqys2zzcssx06thlxk00g0epvynxff5vj46p3en8hz8ax9uy4ckyyfuyet8eqg";

describe("BIP 353 address parsing", () => {
  it("accepts addresses with and without the ₿ prefix", () => {
    expect(parseBip353Address("₿you@example.com")).toEqual({
      ok: true,
      parts: {
        user: "you",
        domain: "example.com",
        normalized: "you@example.com",
      },
    });
    expect(parseBip353Address("you@example.com").ok).toBe(true);
  });

  it("lowercases the domain and strips the prefix for storage", () => {
    const parsed = parseBip353Address("₿You@Example.COM");
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.parts.normalized).toBe("You@example.com");
    expect(formatBip353Display(parsed.parts.normalized)).toBe("₿You@example.com");
  });

  it("rejects malformed values without calling them Lightning Addresses", () => {
    const result = parseBip353Address("not-an-address");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.toLowerCase()).not.toContain("lightning");
  });

  it("builds the BIP 353 DNS owner name", () => {
    expect(dnsNameForBip353("matt", "mattcorallo.com")).toBe(
      "matt.user._bitcoin-payment.mattcorallo.com"
    );
    expect(stripBip353Prefix("₿matt@mattcorallo.com")).toBe("matt@mattcorallo.com");
  });
});

describe("BIP 353 TXT / URI parsing", () => {
  it("concatenates quoted TXT character-strings without separators", () => {
    expect(concatenateTxtData('"bitcoin:?lno=" "lno1abc"')).toBe("bitcoin:?lno=lno1abc");
    expect(concatenateTxtData("bitcoin:?lno=plain")).toBe("bitcoin:?lno=plain");
  });

  it("extracts a valid BOLT12 offer from a bitcoin: URI", () => {
    const uri = `bitcoin:?lno=${BOLT12_EXAMPLE}`;
    expect(extractBolt12OfferFromBitcoinUri(uri)).toBe(BOLT12_EXAMPLE);
  });

  it("rejects URIs without a valid lno offer", () => {
    expect(extractBolt12OfferFromBitcoinUri("bitcoin:?lno=not-an-offer")).toBeNull();
    expect(extractBolt12OfferFromBitcoinUri("https://example.com")).toBeNull();
  });

  it("requires exactly one bitcoin: TXT record", () => {
    const ok = offerFromBitcoinPaymentTxtRecords([
      `"bitcoin:?lno=${BOLT12_EXAMPLE}"`,
    ]);
    expect(ok).toEqual({ ok: true, offer: BOLT12_EXAMPLE });

    const missing = offerFromBitcoinPaymentTxtRecords(['"v=spf1 -all"']);
    expect(missing.ok).toBe(false);

    const multiple = offerFromBitcoinPaymentTxtRecords([
      `"bitcoin:?lno=${BOLT12_EXAMPLE}"`,
      `"bitcoin:?lno=${BOLT12_EXAMPLE}"`,
    ]);
    expect(multiple.ok).toBe(false);
  });
});

describe("BIP 353 resolve", () => {
  it("returns the offer when DNSSEC-authenticated TXT records resolve", async () => {
    const result = await resolveBip353Bolt12Offer("₿you@example.com", async () => ({
      authentic: true,
      records: [`"bitcoin:?lno=${BOLT12_EXAMPLE}"`],
    }));
    expect(result).toEqual({
      ok: true,
      address: "you@example.com",
      offer: BOLT12_EXAMPLE,
    });
  });

  it("rejects unauthenticated DNS answers", async () => {
    const result = await resolveBip353Bolt12Offer("you@example.com", async () => ({
      authentic: false,
      records: [`"bitcoin:?lno=${BOLT12_EXAMPLE}"`],
    }));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.toLowerCase()).toContain("dnssec");
  });

  it("rejects empty TXT answers", async () => {
    const result = await resolveBip353Bolt12Offer("you@example.com", async () => ({
      authentic: true,
      records: [],
    }));
    expect(result.ok).toBe(false);
  });
});
