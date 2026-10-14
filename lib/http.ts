import { headers } from "next/headers";
import { publicPagePath } from "@/lib/page-urls";
import { resolvePublicSiteOrigin } from "@/lib/site-url";

export function requestIp(headerList: Headers): string {
  const forwarded = headerList.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return headerList.get("x-real-ip") || "unknown";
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

export function publicPageUrl(
  publicCode: string,
  slug: string,
  request?: Request
): string {
  const origin = resolvePublicSiteOrigin(appBaseUrl(request));
  return `${origin}${publicPagePath(publicCode, slug)}`;
}
