import { bech32 } from "@scure/base";
import { describe, expect, it, vi } from "vitest";
import {
  encodeLnurl,
  lightningAddressPayUrl,
  lightningWalletUri,
} from "@/lib/lightning-address";

function decodeLnurl(value: string): string {
  const decoded = bech32.decodeToBytes(value.toLowerCase(), 1023);
  expect(decoded.prefix).toBe("lnurl");
  return new TextDecoder().decode(decoded.bytes);
}

describe("lightningAddressPayUrl", () => {
  it("maps a Lightning Address to its LNURL-pay endpoint", () => {
    expect(lightningAddressPayUrl("you@example.com")).toBe(
      "https://example.com/.well-known/lnurlp/you"
    );
  });

  it("lowercases the local part and domain and encodes reserved characters", () => {
    expect(lightningAddressPayUrl("Alice+Tag@Example.COM")).toBe(
      "https://example.com/.well-known/lnurlp/alice%2Btag"
    );
  });

  it("returns null for an invalid identifier", () => {
    expect(lightningAddressPayUrl("not-an-address")).toBeNull();
    expect(lightningAddressPayUrl("")).toBeNull();
  });
});

describe("lightningWalletUri", () => {
  it("encodes the pay URL as an uppercase lightning: LNURL", () => {
    const uri = lightningWalletUri("you@example.com");
    expect(uri).toMatch(/^lightning:LNURL1/);
    expect(uri).toBe(uri?.toUpperCase().replace(/^LIGHTNING:/, "lightning:"));
    const payload = uri?.slice("lightning:".length) ?? "";
    expect(decodeLnurl(payload)).toBe("https://example.com/.well-known/lnurlp/you");
  });

  it("round-trips a longer address that exceeds the default bech32 length limit", () => {
    const address = `${"a".repeat(64)}@${"b".repeat(40)}.example.com`;
    const uri = lightningWalletUri(address);
    expect(uri?.startsWith("lightning:LNURL1")).toBe(true);
    expect(decodeLnurl(uri!.slice("lightning:".length))).toBe(
      `https://${"b".repeat(40)}.example.com/.well-known/lnurlp/${"a".repeat(64)}`
    );
  });

  it("returns null and does not fetch for an invalid address", () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    expect(lightningWalletUri("not-an-address")).toBeNull();
    expect(encodeLnurl("https://example.com/.well-known/lnurlp/you")).toMatch(/^lnurl1/);
    expect(fetchSpy).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
