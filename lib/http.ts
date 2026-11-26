import { headers } from "next/headers";
import {
  normalizeRateLimitIp,
  UNTRUSTED_RATE_LIMIT_SUBJECT,
} from "@/lib/ip-address";
import { CANONICAL_SITE_URL } from "@/lib/site-metadata";
import { publicPageUrlFromOrigin } from "@/lib/site-url";

export type ClientIpEnv = {
  VERCEL?: string;
  TRUSTED_PROXY_HOPS?: string;
  [name: string]: string | undefined;
};

/** Vercel sets this on its own infrastructure. Self-hosted processes leave it unset. */
export function isVercelDeployment(env: ClientIpEnv = process.env): boolean {
  return env.VERCEL === "1";
}

const MAX_TRUSTED_PROXY_HOPS = 5;

/**
 * Address used for rate limiting.
 *
 * On Vercel, only platform headers are trusted. Vercel overwrites them and
 * does not keep addresses supplied by the visitor. `x-vercel-forwarded-for`
 * is preferred because a proxy placed in front of Vercel can rewrite
 * `x-forwarded-for` and `x-real-ip`.
 *
 * Off Vercel, forwarding headers are ignored unless `TRUSTED_PROXY_HOPS` is
 * the number of reverse proxies that append the connecting address to
 * `X-Forwarded-For`. The appended address is used. A visitor-supplied address
 * at the left of the header is not. Set the variable only when the app cannot
 * be reached except through those proxies.
 *
 * A missing or malformed address becomes one shared subject, so omitting the
 * header does not open a new limit.
 */
export function requestIp(
  headerList: Headers,
  env: ClientIpEnv = process.env
): string {
  const candidate = readTrustedClientIp(headerList, env);
  if (!candidate) return UNTRUSTED_RATE_LIMIT_SUBJECT;
  return normalizeRateLimitIp(candidate) ?? UNTRUSTED_RATE_LIMIT_SUBJECT;
}

function readTrustedClientIp(headerList: Headers, env: ClientIpEnv): string | null {
  if (isVercelDeployment(env)) {
    return (
      firstAddress(headerList.get("x-vercel-forwarded-for")) ??
      firstAddress(headerList.get("x-real-ip")) ??
      firstAddress(headerList.get("x-forwarded-for"))
    );
  }

  const hops = trustedProxyHops(env);
  if (hops < 1) return null;
  const chain = splitAddresses(headerList.get("x-forwarded-for"));
  const index = chain.length - hops;
  if (index < 0) return null;
  return chain[index] ?? null;
}

function trustedProxyHops(env: ClientIpEnv): number {
  const raw = env.TRUSTED_PROXY_HOPS?.trim();
  if (!raw || !/^[1-9]\d*$/u.test(raw)) return 0;
  const parsed = Number(raw);
  if (parsed > MAX_TRUSTED_PROXY_HOPS) return 0;
  return parsed;
}

function firstAddress(value: string | null): string | null {
  return splitAddresses(value)[0] ?? null;
}

function splitAddresses(value: string | null): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

export async function currentRequestIp(): Promise<string> {
  return requestIp(await headers());
}

export function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!host) return false;
  if (!origin) {
    const site = request.headers.get("sec-fetch-site");
    return site === "same-origin" || site === "none" || site === null;
  }
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function appBaseUrl(request?: Request): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL;
  if (configured) return configured.replace(/\/$/, "");
  if (request) {
    const host =
      request.headers.get("x-forwarded-host") || request.headers.get("host");
    const proto = request.headers.get("x-forwarded-proto") || "http";
    if (host) return `${proto}://${host}`;
  }
  return "";
}

export async function currentAppBaseUrl(): Promise<string> {
  const headerList = await headers();
  return appBaseUrl(new Request("https://localhost", { headers: headerList }));
}

/** Absolute public page URL on the same origin as `metadataBase` / canonical tags. */
export function publicPageUrl(publicCode: string, slug: string): string {
  return publicPageUrlFromOrigin(CANONICAL_SITE_URL, publicCode, slug);
}
