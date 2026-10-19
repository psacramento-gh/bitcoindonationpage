import { describe, expect, it, vi } from "vitest";
import {
  fetchPinnedTryingAddresses,
  isBlockedIpAddress,
  isBlockedHostname,
  resolvePublicHostnameAddresses,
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

  it("marks transient DNS resolution failures as inconclusive", async () => {
    const unresolved = await resolvePublicHostnameAddresses(
      "missing.example",
      async () => {
        throw new Error("ENOTFOUND");
      }
    );
    expect(unresolved.ok).toBe(false);
    if (!unresolved.ok) expect(unresolved.conclusive).toBe(false);

    const empty = await resolvePublicHostnameAddresses(
      "empty.example",
      async () => []
    );
    expect(empty.ok).toBe(false);
    if (!empty.ok) expect(empty.conclusive).toBe(false);

    const blocked = await resolvePublicHostnameAddresses("localhost");
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.conclusive).toBe(true);

    const viaSafeFetch = await safeFetchText({
      url: "https://missing.example/.well-known/bitcoindonationpage.txt",
      resolveHostname: async () => {
        throw new Error("ENOTFOUND");
      },
    });
    expect(viaSafeFetch.ok).toBe(false);
    if (!viaSafeFetch.ok) expect(viaSafeFetch.conclusive).toBe(false);
  });

  it("tries later validated addresses when the first connect fails", async () => {
    const url = new URL("https://example.com/.well-known/bitcoindonationpage.txt");
    const attempted: string[] = [];
    const response = await fetchPinnedTryingAddresses({
      url,
      addresses: ["1.1.1.1", "8.8.8.8"],
      headers: {},
      connect: async ({ address }) => {
        attempted.push(address);
        if (address === "1.1.1.1") {
          throw new Error("ECONNREFUSED");
        }
        return new Response("bdp-verify=ok", { status: 200 });
      },
    });
    expect(attempted).toEqual(["1.1.1.1", "8.8.8.8"]);
    expect(await response.text()).toBe("bdp-verify=ok");
  });

  it("treats HTTP 429 as inconclusive and cancels oversized Content-Length bodies", async () => {
    const rateLimited = await safeFetchText({
      url: "https://example.com/.well-known/bitcoindonationpage.txt",
      resolveHostname: async () => ["93.184.216.34"],
      fetchImpl: (async () =>
        new Response("slow down", { status: 429 })) as typeof fetch,
    });
    expect(rateLimited.ok).toBe(false);
    if (!rateLimited.ok) expect(rateLimited.conclusive).toBe(false);

    let cancelled = false;
    const stream = new ReadableStream<Uint8Array>({
      start() {},
      cancel() {
        cancelled = true;
      },
    });
    const oversized = await safeFetchText({
      url: "https://example.com/.well-known/bitcoindonationpage.txt",
      maxBytes: 8,
      resolveHostname: async () => ["93.184.216.34"],
      fetchImpl: (async () =>
        new Response(stream, {
          status: 200,
          headers: { "content-length": "99999" },
        })) as typeof fetch,
    });
    expect(oversized.ok).toBe(false);
    if (!oversized.ok) expect(oversized.error).toMatch(/too large/i);
    expect(cancelled).toBe(true);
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
