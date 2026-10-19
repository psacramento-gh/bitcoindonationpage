import { describe, expect, it } from "vitest";
import {
  canonicalDomainLinkUrl,
  dnsNameForDomainProof,
  isVerifiableDomainUrl,
  parseDomainLinkUrl,
  wellKnownProofUrl,
} from "@/lib/link-verification/domain";

describe("domain link parsing", () => {
  it("accepts custom website hosts and canonicalizes to https://hostname", () => {
    expect(parseDomainLinkUrl("https://Example.com/about?x=1")).toEqual({
      hostname: "example.com",
      canonicalUrl: "https://example.com",
    });
    expect(canonicalDomainLinkUrl("http://www.example.org/")).toBe(
      "https://www.example.org"
    );
    expect(isVerifiableDomainUrl("https://docs.myproject.dev")).toBe(true);
  });

  it("rejects social platforms, localhost, IPs, and bare hosts", () => {
    expect(isVerifiableDomainUrl("https://github.com/alice")).toBe(false);
    expect(isVerifiableDomainUrl("https://x.com/alice")).toBe(false);
    expect(isVerifiableDomainUrl("https://localhost")).toBe(false);
    expect(isVerifiableDomainUrl("https://192.168.1.1")).toBe(false);
    expect(isVerifiableDomainUrl("https://intranet")).toBe(false);
    expect(parseDomainLinkUrl("ftp://example.com")).toBeNull();
  });

  it("builds DNS and well-known proof locations", () => {
    expect(dnsNameForDomainProof("Example.COM")).toBe(
      "_bitcoindonationpage.example.com"
    );
    expect(wellKnownProofUrl("Example.COM")).toBe(
      "https://example.com/.well-known/bitcoindonationpage.txt"
    );
  });
});
