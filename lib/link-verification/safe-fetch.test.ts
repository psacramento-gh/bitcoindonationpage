import { describe, expect, it, vi } from "vitest";
import {
  isBlockedIpAddress,
  isBlockedHostname,
  safeFetchText,
} from "@/lib/link-verification/safe-fetch";

describe("SSRF helpers", () => {
  it("blocks private and special-use addresses", () => {
    expect(isBlockedIpAddress("127.0.0.1")).toBe(true);
    expect(isBlockedIpAddress("10.0.0.5")).toBe(true);
    expect(isBlockedIpAddress("192.168.0.1")).toBe(true);
    expect(isBlockedIpAddress("169.254.169.254")).toBe(true);
    expect(isBlockedIpAddress("172.16.4.1")).toBe(true);
    expect(isBlockedIpAddress("::1")).toBe(true);
    expect(isBlockedIpAddress("8.8.8.8")).toBe(false);
  });

  it("blocks localhost-style hostnames", () => {
    expect(isBlockedHostname("localhost")).toBe(true);
    expect(isBlockedHostname("foo.local")).toBe(true);
    expect(isBlockedHostname("example.com")).toBe(false);
  });

  it("refuses redirects and oversized bodies", async () => {
    const fetchImpl = vi.fn(async () => {
      return new Response(null, {
        status: 302,
        headers: { Location: "http://127.0.0.1/secret" },
      });
    });
    const redirected = await safeFetchText({
      url: "https://example.com/.well-known/bitcoindonationpage.txt",
      resolveHostname: async () => ["93.184.216.34"],
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(redirected.ok).toBe(false);
    if (!redirected.ok) {
      expect(redirected.conclusive).toBe(true);
      expect(redirected.error).toMatch(/redirect/i);
    }

    const big = await safeFetchText({
      url: "https://example.com/.well-known/bitcoindonationpage.txt",
      maxBytes: 8,
      resolveHostname: async () => ["93.184.216.34"],
      fetchImpl: (async () =>
        new Response("this is longer than eight", { status: 200 })) as typeof fetch,
    });
    expect(big.ok).toBe(false);
    if (!big.ok) expect(big.error).toMatch(/too large/i);
  });

  it("returns body text for a successful fetch", async () => {
    const result = await safeFetchText({
      url: "https://example.com/.well-known/bitcoindonationpage.txt",
      resolveHostname: async () => ["93.184.216.34"],
      fetchImpl: (async () =>
        new Response("bdp-verify=abc-token", { status: 200 })) as typeof fetch,
    });
    expect(result).toEqual({
      ok: true,
      status: 200,
      body: "bdp-verify=abc-token",
    });
  });

  it("cancels while streaming once the body exceeds maxBytes", async () => {
    const encoder = new TextEncoder();
    let cancelled = false;
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode("12345678"));
        controller.enqueue(encoder.encode("9extra"));
      },
      cancel() {
        cancelled = true;
      },
    });
    const result = await safeFetchText({
      url: "https://example.com/.well-known/bitcoindonationpage.txt",
      maxBytes: 8,
      resolveHostname: async () => ["93.184.216.34"],
      fetchImpl: (async () =>
        new Response(stream, { status: 200 })) as typeof fetch,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/too large/i);
    expect(cancelled).toBe(true);
  });
});
