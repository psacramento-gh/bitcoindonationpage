import { describe, expect, it } from "vitest";
import { checkDomainProof } from "@/lib/link-verification/domain-check";

describe("checkDomainProof", () => {
  const token = "bdp-verify=code-abc123XYZ";

  it("verifies via DNS TXT when the token is present", async () => {
    const result = await checkDomainProof({
      url: "https://example.com/about",
      proofToken: token,
      fetchTxt: async () => ({
        authentic: true,
        records: [`"${token}"`],
      }),
      fetchImpl: (async () => {
        throw new Error("well-known should not be needed");
      }) as typeof fetch,
    });
    expect(result).toEqual({
      ok: true,
      method: "dns_txt",
      hostname: "example.com",
      canonicalUrl: "https://example.com",
    });
  });

  it("falls back to the well-known file", async () => {
    const result = await checkDomainProof({
      url: "https://example.com",
      proofToken: token,
      fetchTxt: async () => ({ authentic: true, records: [] }),
      resolveHostname: async () => ["93.184.216.34"],
      fetchImpl: (async () =>
        new Response(`proof: ${token}\n`, { status: 200 })) as typeof fetch,
    });
    expect(result).toEqual({
      ok: true,
      method: "well_known",
      hostname: "example.com",
      canonicalUrl: "https://example.com",
    });
  });

  it("is a conclusive failure when both methods lack the token", async () => {
    const result = await checkDomainProof({
      url: "https://example.com",
      proofToken: token,
      fetchTxt: async () => ({
        authentic: true,
        records: ['"bdp-verify=other-page"'],
      }),
      resolveHostname: async () => ["93.184.216.34"],
      fetchImpl: (async () =>
        new Response("nope", { status: 200 })) as typeof fetch,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.conclusive).toBe(true);
      expect(result.error).toMatch(/No matching proof token/i);
    }
  });

  it("is inconclusive when DNS fails and well-known is unreachable", async () => {
    const result = await checkDomainProof({
      url: "https://example.com",
      proofToken: token,
      fetchTxt: async () => {
        throw new Error("dns down");
      },
      resolveHostname: async () => ["93.184.216.34"],
      fetchImpl: (async () => {
        throw new Error("network");
      }) as typeof fetch,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.conclusive).toBe(false);
    }
  });

  it("rejects non-domain URLs conclusively", async () => {
    const result = await checkDomainProof({
      url: "https://github.com/alice",
      proofToken: token,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.conclusive).toBe(true);
  });

  it("treats DNS lookup errors as inconclusive even when well-known is missing", async () => {
    const result = await checkDomainProof({
      url: "https://example.com",
      proofToken: token,
      fetchTxt: async () => {
        throw new Error("DNS lookup returned status 2.");
      },
      resolveHostname: async () => ["93.184.216.34"],
      fetchImpl: (async () =>
        new Response(null, { status: 404 })) as typeof fetch,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.conclusive).toBe(false);
      expect(result.error).toMatch(/Could not look up the DNS TXT/i);
    }
  });
});
