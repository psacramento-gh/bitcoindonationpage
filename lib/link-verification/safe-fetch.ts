import http from "node:http";
import https from "node:https";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { Readable } from "node:stream";
import type { RequestOptions } from "node:http";

const DEFAULT_TIMEOUT_MS = 8_000;
const DEFAULT_MAX_BYTES = 8_192;

/**
 * True when an IP must not be contacted for server-side proof fetches (SSRF).
 */
export function isBlockedIpAddress(ip: string): boolean {
  const value = ip.trim().toLowerCase();
  if (!value) return true;

  if (value.includes(":")) {
    if (value === "::" || value === "::1") return true;
    if (value.startsWith("fe80:")) return true;
    if (value.startsWith("fc") || value.startsWith("fd")) return true;
    if (value.startsWith("::ffff:")) {
      return isBlockedIpAddress(value.slice("::ffff:".length));
    }
    return false;
  }

  const parts = value.split(".").map((part) => Number.parseInt(part, 10));
  if (parts.length !== 4 || parts.some((part) => !Number.isFinite(part))) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

export function isBlockedHostname(hostname: string): boolean {
  const host = hostname.trim().toLowerCase();
  if (!host) return true;
  if (host === "localhost") return true;
  if (host.endsWith(".localhost") || host.endsWith(".local")) return true;
  if (host.endsWith(".internal") || host.endsWith(".intranet")) return true;
  if (host === "metadata.google.internal") return true;
  if (isIP(host) !== 0) return isBlockedIpAddress(host);
  return false;
}

export type ResolveHostnameAddresses = (hostname: string) => Promise<string[]>;

export type ResolvePublicHostnameResult =
  | { ok: true; addresses: string[] }
  | {
      ok: false;
      error: string;
      /**
       * Policy rejects (blocked host/IP) are conclusive. Transient resolver
       * failures must stay inconclusive so badges are not downgraded.
       */
      conclusive: boolean;
    };

export async function resolvePublicHostnameAddresses(
  hostname: string,
  resolve: ResolveHostnameAddresses = defaultResolve
): Promise<ResolvePublicHostnameResult> {
  if (isBlockedHostname(hostname)) {
    return {
      ok: false,
      error: "This hostname cannot be used for verification.",
      conclusive: true,
    };
  }
  if (isIP(hostname) !== 0) {
    if (isBlockedIpAddress(hostname)) {
      return {
        ok: false,
        error: "This hostname cannot be used for verification.",
        conclusive: true,
      };
    }
    return { ok: true, addresses: [hostname] };
  }

  let addresses: string[];
  try {
    addresses = await resolve(hostname);
  } catch {
    return {
      ok: false,
      error: "Could not resolve this domain. Check the hostname and try again.",
      conclusive: false,
    };
  }
  if (addresses.length === 0) {
    return {
      ok: false,
      error: "Could not resolve this domain. Check the hostname and try again.",
      conclusive: false,
    };
  }
  const publicAddresses = addresses.filter(
    (address) => !isBlockedIpAddress(address)
  );
  if (publicAddresses.length === 0) {
    return {
      ok: false,
      error: "This hostname cannot be used for verification.",
      conclusive: true,
    };
  }
  // If any address was private, refuse the host entirely (mixed public/private
  // answers are treated as unsafe rather than partially usable).
  if (publicAddresses.length !== addresses.length) {
    return {
      ok: false,
      error: "This hostname cannot be used for verification.",
      conclusive: true,
    };
  }
  return { ok: true, addresses: publicAddresses };
}

async function defaultResolve(hostname: string): Promise<string[]> {
  const results = await lookup(hostname, { all: true, verbatim: true });
  return results.map((entry) => entry.address);
}

export type SafeFetchResult =
  | { ok: true; status: number; body: string }
  | {
      ok: false;
      error: string;
      /** Transport / policy failure vs a definitive HTTP response without the proof. */
      conclusive: boolean;
      status?: number;
    };

/**
 * Fetch a URL for proof checking with SSRF guards: public DNS only, pinned
 * connect address (no DNS rebinding), no redirects, timeout, and a hard
 * streamed response size cap.
 */
export async function safeFetchText(input: {
  url: string;
  timeoutMs?: number;
  maxBytes?: number;
  resolveHostname?: ResolveHostnameAddresses;
  /**
   * Test seam. When omitted, the default fetcher connects to validated IPs
   * while preserving Host / TLS SNI for the original hostname.
   */
  fetchImpl?: typeof fetch;
}): Promise<SafeFetchResult> {
  let parsed: URL;
  try {
    parsed = new URL(input.url);
  } catch {
    return { ok: false, error: "Invalid proof URL.", conclusive: true };
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      ok: false,
      error: "Only http:// and https:// proof URLs are allowed.",
      conclusive: true,
    };
  }

  const timeoutMs = input.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxBytes = input.maxBytes ?? DEFAULT_MAX_BYTES;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const headers: Record<string, string> = {
    Accept: "text/plain, */*",
    "User-Agent": "BitcoinDonationPage-DomainVerify/1.0",
  };

  try {
    // Resolution shares the overall deadline so a stalled dns.lookup cannot
    // hang Check now / cron past timeoutMs.
    const resolved = await Promise.race([
      resolvePublicHostnameAddresses(parsed.hostname, input.resolveHostname),
      abortPromise(controller.signal),
    ]);
    if (!resolved.ok) {
      return {
        ok: false,
        error: resolved.error,
        conclusive: resolved.conclusive,
      };
    }

    const response = input.fetchImpl
      ? await input.fetchImpl(parsed.href, {
          method: "GET",
          redirect: "manual",
          cache: "no-store",
          signal: controller.signal,
          headers,
        })
      : await fetchPinnedTryingAddresses({
          url: parsed,
          addresses: resolved.addresses,
          headers,
          signal: controller.signal,
        });

    if (response.status >= 300 && response.status < 400) {
      await cancelResponseBody(response);
      return {
        ok: false,
        error:
          "The proof file redirected to another URL. Host the token at the exact .well-known path with no redirect.",
        conclusive: true,
        status: response.status,
      };
    }

    if (response.status === 404) {
      await cancelResponseBody(response);
      return {
        ok: false,
        error: "No proof file was found at the .well-known path.",
        conclusive: true,
        status: 404,
      };
    }

    if (!response.ok) {
      await cancelResponseBody(response);
      return {
        ok: false,
        error: `The proof file URL returned HTTP ${response.status}.`,
        // Rate limits / request timeouts are transient; other 4xx are not.
        conclusive: isConclusiveHttpFailure(response.status),
        status: response.status,
      };
    }

    const body = await readBodyLimited(response, maxBytes);
    if (body === null) {
      return {
        ok: false,
        error: "The proof file is too large.",
        conclusive: true,
        status: response.status,
      };
    }
    return { ok: true, status: response.status, body };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return {
        ok: false,
        error: "Timed out while fetching the proof file.",
        conclusive: false,
      };
    }
    return {
      ok: false,
      error: "Could not fetch the proof file. Try again shortly.",
      conclusive: false,
    };
  } finally {
    clearTimeout(timer);
  }
}

function isConclusiveHttpFailure(status: number): boolean {
  if (status === 408 || status === 429) return false;
  return status >= 400 && status < 500;
}

function abortPromise(signal: AbortSignal): Promise<never> {
  return new Promise((_, reject) => {
    if (signal.aborted) {
      const error = new Error("Aborted");
      error.name = "AbortError";
      reject(error);
      return;
    }
    signal.addEventListener(
      "abort",
      () => {
        const error = new Error("Aborted");
        error.name = "AbortError";
        reject(error);
      },
      { once: true }
    );
  });
}

async function cancelResponseBody(response: Response): Promise<void> {
  try {
    await response.body?.cancel();
  } catch {
    // Best-effort close of an unused body / underlying socket.
  }
}

/**
 * Try each validated address until one accepts the TCP/TLS connection.
 * Stays within the shared AbortSignal timeout budget.
 */
export async function fetchPinnedTryingAddresses(input: {
  url: URL;
  addresses: string[];
  headers: Record<string, string>;
  signal?: AbortSignal;
  /** Test seam for per-address connect attempts. */
  connect?: typeof fetchPinnedToAddress;
}): Promise<Response> {
  const connect = input.connect ?? fetchPinnedToAddress;
  let lastError: unknown;
  for (const address of input.addresses) {
    if (input.signal?.aborted) {
      const error = new Error("Aborted");
      error.name = "AbortError";
      throw error;
    }
    try {
      return await connect({
        url: input.url,
        address,
        headers: input.headers,
        signal: input.signal,
      });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") throw error;
      lastError = error;
    }
  }
  if (lastError instanceof Error) throw lastError;
  throw new Error("Could not connect to any resolved address.");
}

/**
 * Connect to a previously validated address while keeping Host / SNI as the
 * original hostname so DNS cannot rebind between resolve and connect.
 */
export function fetchPinnedToAddress(input: {
  url: URL;
  address: string;
  headers: Record<string, string>;
  signal?: AbortSignal;
}): Promise<Response> {
  const { url, address, headers, signal } = input;
  const isHttps = url.protocol === "https:";
  const transport = isHttps ? https : http;
  const port = url.port
    ? Number.parseInt(url.port, 10)
    : isHttps
      ? 443
      : 80;
  const path = `${url.pathname}${url.search}`;
  const hostHeader = url.host;

  const options: RequestOptions = {
    protocol: url.protocol,
    hostname: address,
    port,
    path,
    method: "GET",
    headers: {
      ...headers,
      Host: hostHeader,
    },
    // Prefer the address family that matches the pinned IP.
    family: address.includes(":") ? 6 : 4,
    // AbortSignal is supported on Node 18+ ClientRequest options.
    signal,
  };
  if (isHttps) {
    (options as https.RequestOptions).servername = url.hostname;
  }

  return new Promise((resolve, reject) => {
    const req = transport.request(options, (res) => {
      const status = res.statusCode ?? 0;
      const headerEntries: [string, string][] = [];
      for (const [key, value] of Object.entries(res.headers)) {
        if (typeof value === "string") headerEntries.push([key, value]);
        else if (Array.isArray(value)) {
          for (const item of value) headerEntries.push([key, item]);
        }
      }
      resolve(
        new Response(Readable.toWeb(res) as ReadableStream, {
          status,
          headers: headerEntries,
        })
      );
    });
    req.on("error", reject);
    req.end();
  });
}

async function readBodyLimited(
  response: Response,
  maxBytes: number
): Promise<string | null> {
  const lengthHeader = response.headers.get("content-length");
  if (lengthHeader) {
    const length = Number.parseInt(lengthHeader, 10);
    if (Number.isFinite(length) && length > maxBytes) {
      await cancelResponseBody(response);
      return null;
    }
  }

  if (!response.body) {
    return "";
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.byteLength === 0) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => undefined);
        return null;
      }
      chunks.push(value);
    }
  } catch {
    await reader.cancel().catch(() => undefined);
    throw new Error("Failed to read proof file body.");
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(merged);
}
