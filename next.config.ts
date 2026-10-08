import type { NextConfig } from "next";
import { withBotId } from "botid/next/config";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'"}`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self'",
      // Keep connect-src narrow: Lightning invoice/LNURL fetches belong in the
      // donor wallet (WebLN), not in this origin or a third-party proxy.
      "connect-src 'self' https://api.vercel.com",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join("; "),
  },
];

const embedHeaders = [
  { key: "Access-Control-Allow-Origin", value: "*" },
  { key: "Cross-Origin-Resource-Policy", value: "cross-origin" },
  {
    key: "Cache-Control",
    value: "public, max-age=31536000, immutable",
  },
  { key: "Content-Type", value: "text/javascript; charset=utf-8" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  serverExternalPackages: ["@electric-sql/pglite", "postgres", "hallmarks"],
  async headers() {
    return [
      { source: "/embed/:path*", headers: [...securityHeaders, ...embedHeaders] },
      { source: "/:path*", headers: securityHeaders },
    ];
  },
};

export default withBotId(nextConfig);
