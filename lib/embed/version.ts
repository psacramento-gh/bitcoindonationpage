/** Pinned embed renderer version. Never overwrite a published file; bump this instead. */
export const EMBED_RENDERER_VERSION = "1.0.10";

/**
 * Tag used by renderers v1.0.0–v1.0.3. Those published files all call
 * `customElements.define` with this one name, so they cannot coexist.
 */
export const EMBED_CUSTOM_ELEMENT = "bitcoin-donation-page";

/**
 * Tag this build registers. Kept as a literal so the published script contains
 * the name even after minification. Must match {@link embedElementName} for
 * {@link EMBED_RENDERER_VERSION}.
 */
export const EMBED_ELEMENT_NAME = "bitcoin-donation-page-v1-0-10";

/** Versions whose shipped bundles register {@link EMBED_CUSTOM_ELEMENT}. */
const SHARED_ELEMENT_VERSIONS = new Set(["1.0.0", "1.0.1", "1.0.2", "1.0.3"]);

/**
 * Custom element name for a renderer version.
 * From v1.0.4 on, each published script registers its own tag so two versions
 * on one host page keep their own behavior instead of the first script to
 * finish winning `customElements.define`.
 */
export function embedElementName(version = EMBED_RENDERER_VERSION): string {
  if (version === EMBED_RENDERER_VERSION) return EMBED_ELEMENT_NAME;
  if (SHARED_ELEMENT_VERSIONS.has(version)) return EMBED_CUSTOM_ELEMENT;
  const suffix = version
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!suffix) return EMBED_CUSTOM_ELEMENT;
  return `${EMBED_CUSTOM_ELEMENT}-v${suffix}`;
}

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
