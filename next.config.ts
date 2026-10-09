import type { NextConfig } from "next";
import { withBotId } from "botid/next/config";
import { PUBLISHED_EMBED_FILES } from "./lib/embed/assets";

const immutableAssetHeaders = [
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
    return PUBLISHED_EMBED_FILES.map((file) => ({
      source: `/embed/${file}`,
      headers: immutableAssetHeaders,
    }));
  },
};

export default withBotId(nextConfig);
