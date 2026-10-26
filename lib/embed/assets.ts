/** Shipped renderer files. Only these paths receive immutable caching. */
export const PUBLISHED_EMBED_FILES = [
  "v1.0.0.js",
  "v1.0.1.js",
  "v1.0.2.js",
  "v1.0.3.js",
  "v1.0.4.js",
  "v1.0.5.js",
  "v1.0.6.js",
  "v1.0.7.js",
  "v1.0.8.js",
  "v1.0.9.js",
  "v1.0.10.js",
  "v1.0.11.js",
  "v1.0.12.js",
  "v1.0.13.js",
  "v1.0.14.js",
  "v1.0.15.js",
  "v1.0.16.js",
  "v1.0.17.js",
] as const;

export function publishedEmbedAssetPath(file: (typeof PUBLISHED_EMBED_FILES)[number]): string {
  return `/embed/${file}`;
}

export function isPublishedEmbedAsset(pathname: string): boolean {
  return PUBLISHED_EMBED_FILES.some((file) => pathname === `/embed/${file}`);
}

/** Missing files under /embed must not be cached as successful assets. */
export function isMissingEmbedAsset(pathname: string): boolean {
  if (pathname !== "/embed" && !pathname.startsWith("/embed/")) return false;
  return !isPublishedEmbedAsset(pathname);
}
