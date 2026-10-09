/** Pinned embed renderer version. Never overwrite a published file; bump this instead. */
export const EMBED_RENDERER_VERSION = "1.0.3";

export const EMBED_CUSTOM_ELEMENT = "bitcoin-donation-page";

export function embedRendererPath(version = EMBED_RENDERER_VERSION): string {
  return `/embed/v${version}.js`;
}

export function embedRendererUrl(
  baseUrl: string,
  version = EMBED_RENDERER_VERSION
): string {
  const origin = baseUrl.replace(/\/$/, "");
  return `${origin}${embedRendererPath(version)}`;
}
