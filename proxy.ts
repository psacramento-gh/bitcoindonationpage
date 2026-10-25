import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isMissingEmbedAsset } from "@/lib/embed/assets";
import {
  documentSecurityHeaders,
  EMBED_ROBOTS_HEADER,
  framePolicyForPath,
  isDonationEmbedPath,
  MISSING_ASSET_CACHE_CONTROL,
} from "@/lib/security-headers";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isMissingEmbedAsset(pathname)) {
    const headers = new Headers();
    headers.set("Cache-Control", MISSING_ASSET_CACHE_CONTROL);
    headers.set("CDN-Cache-Control", MISSING_ASSET_CACHE_CONTROL);
    headers.set("Content-Type", "text/plain; charset=utf-8");
    for (const header of documentSecurityHeaders("deny")) {
      headers.set(header.key, header.value);
    }
    return new NextResponse("Not found", { status: 404, headers });
  }

  const requestHeaders = new Headers(request.headers);
  if (isDonationEmbedPath(pathname)) {
    requestHeaders.set("x-bdp-embed", "1");
  }
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  for (const header of documentSecurityHeaders(framePolicyForPath(pathname))) {
    response.headers.set(header.key, header.value);
  }
  if (isDonationEmbedPath(pathname)) {
    response.headers.set("X-Robots-Tag", EMBED_ROBOTS_HEADER);
  }
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon$|apple-icon|manifest.webmanifest|icon-192x192\\.png|icon-512x512\\.png).*)",
  ],
};
