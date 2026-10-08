import {
  EMBED_CUSTOM_ELEMENT,
  EMBED_RENDERER_VERSION,
  embedRendererPath,
} from "@/lib/embed/version";

let cachedRendererSource: Promise<string> | null = null;
let customElementReady: Promise<void> | null = null;

/** Fetch the published embed renderer once (creator Export UI / iframe inlining). */
export function loadEmbedRendererSource(
  version = EMBED_RENDERER_VERSION
): Promise<string> {
  if (!cachedRendererSource) {
    cachedRendererSource = fetch(embedRendererPath(version), {
      credentials: "same-origin",
      cache: "force-cache",
    }).then(async (response) => {
      if (!response.ok) {
        cachedRendererSource = null;
        throw new Error(`Unable to load embed renderer v${version}`);
      }
      return response.text();
    });
  }
  return cachedRendererSource;
}

/** Ensure the web component custom element is defined in this document. */
export function ensureEmbedCustomElement(
  version = EMBED_RENDERER_VERSION
): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.resolve();
  }
  if (customElements.get(EMBED_CUSTOM_ELEMENT)) {
    return Promise.resolve();
  }
  if (!customElementReady) {
    customElementReady = new Promise<void>((resolve, reject) => {
      const src = embedRendererPath(version);
      const existing = document.querySelector<HTMLScriptElement>(
        `script[data-bdp-embed="${version}"]`
      );
      if (existing) {
        customElements
          .whenDefined(EMBED_CUSTOM_ELEMENT)
          .then(() => resolve())
          .catch(reject);
        return;
      }
      const script = document.createElement("script");
      script.type = "module";
      script.src = src;
      script.dataset.bdpEmbed = version;
      script.onload = () => {
        customElements
          .whenDefined(EMBED_CUSTOM_ELEMENT)
          .then(() => resolve())
          .catch(reject);
      };
      script.onerror = () => {
        customElementReady = null;
        reject(new Error(`Unable to load embed renderer v${version}`));
      };
      document.head.append(script);
    });
  }
  return customElementReady;
}
