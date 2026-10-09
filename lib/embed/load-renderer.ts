import {
  EMBED_RENDERER_VERSION,
  embedElementName,
  embedRendererPath,
} from "@/lib/embed/version";

const cachedRendererSource = new Map<string, Promise<string>>();
const customElementReady = new Map<string, Promise<void>>();

/** Fetch one published embed renderer (creator Export UI / iframe inlining). */
export function loadEmbedRendererSource(
  version = EMBED_RENDERER_VERSION
): Promise<string> {
  const existing = cachedRendererSource.get(version);
  if (existing) return existing;

  const pending = fetch(embedRendererPath(version), {
    credentials: "same-origin",
    cache: "force-cache",
  }).then(async (response) => {
    if (!response.ok) {
      if (cachedRendererSource.get(version) === pending) {
        cachedRendererSource.delete(version);
      }
      throw new Error(`Unable to load embed renderer v${version}`);
    }
    return response.text();
  });
  void pending.catch(() => {
    if (cachedRendererSource.get(version) === pending) {
      cachedRendererSource.delete(version);
    }
  });
  cachedRendererSource.set(version, pending);
  return pending;
}

/** Ensure this renderer version's custom element is defined in this document. */
export function ensureEmbedCustomElement(
  version = EMBED_RENDERER_VERSION
): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.resolve();
  }
  const tagName = embedElementName(version);
  if (customElements.get(tagName)) {
    return Promise.resolve();
  }
  const existingReady = customElementReady.get(version);
  if (existingReady) return existingReady;

  const ready = new Promise<void>((resolve, reject) => {
    const src = embedRendererPath(version);
    const existing = document.querySelector<HTMLScriptElement>(
      `script[data-bdp-embed="${version}"]`
    );
    const whenReady = () => {
      customElements.whenDefined(tagName).then(() => resolve()).catch(reject);
    };
    if (existing) {
      whenReady();
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.dataset.bdpEmbed = version;
    script.onload = whenReady;
    script.onerror = () => {
      if (customElementReady.get(version) === ready) {
        customElementReady.delete(version);
      }
      reject(new Error(`Unable to load embed renderer v${version}`));
    };
    document.head.append(script);
  });
  customElementReady.set(version, ready);
  return ready;
}
