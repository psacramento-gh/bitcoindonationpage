import { paynymDirectoryBaseUrl } from "@/lib/paynym";

export type FramePolicy = "allow" | "deny";

export function isDonationEmbedPath(pathname: string): boolean {
  const path =
    pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  const parts = path.split("/").filter(Boolean);
  // Canonical: /{publicCode}/{slug}/embed — also allow legacy /{slug}/embed during redirects.
  return (
    (parts.length === 3 && parts[2] === "embed") ||
    (parts.length === 2 && parts[1] === "embed")
  );
}

export function framePolicyForPath(pathname: string): FramePolicy {
  return isDonationEmbedPath(pathname) ? "allow" : "deny";
}

/** Origin allowed for PayNym directory avatars (Sparrow-compatible URL). */
export function paynymImageSrcOrigin(): string {
  try {
    return new URL(paynymDirectoryBaseUrl()).origin;
  } catch {
    return "https://paynym.rs";
  }
}

export function contentSecurityPolicy(frame: FramePolicy): string {
  const scriptSrc = [
    "'self'",
    "'unsafe-inline'",
    "'wasm-unsafe-eval'",
    process.env.NODE_ENV === "production" ? "" : "'unsafe-eval'",
  ]
    .filter(Boolean)
    .join(" ");

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${paynymImageSrcOrigin()}`,
    "font-src 'self'",
    "connect-src 'self' https://api.vercel.com",
    frame === "allow" ? "frame-ancestors *" : "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
}

export type HeaderPair = { key: string; value: string };

export function documentSecurityHeaders(frame: FramePolicy): HeaderPair[] {
  const headers: HeaderPair[] = [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "no-referrer" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=()",
    },
    { key: "Content-Security-Policy", value: contentSecurityPolicy(frame) },
  ];
  if (frame === "deny") {
    headers.push({ key: "X-Frame-Options", value: "DENY" });
  }
  return headers;
}

export const EMBED_ROBOTS_HEADER = "noindex, nofollow";
export const MISSING_ASSET_CACHE_CONTROL = "no-store";
