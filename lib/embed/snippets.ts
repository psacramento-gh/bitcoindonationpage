import { encodeEmbedSnapshot, escapeHtmlAttribute } from "@/lib/embed/encode";
import type { EmbedSnapshot } from "@/lib/embed/types";
import {
  EMBED_RENDERER_VERSION,
  embedElementName,
  embedRendererUrl,
} from "@/lib/embed/version";

export function buildWebComponentSnippet(input: {
  snapshot: EmbedSnapshot;
  baseUrl: string;
  version?: string;
}): string {
  const version = input.version ?? EMBED_RENDERER_VERSION;
  const data = escapeHtmlAttribute(encodeEmbedSnapshot(input.snapshot));
  const src = escapeHtmlAttribute(embedRendererUrl(input.baseUrl, version));
  const tag = embedElementName(version);
  return [
    `<${tag}`,
    `  data="${data}"`,
    `></${tag}>`,
    `<script src="${src}" async></script>`,
  ].join("\n");
}

/**
 * Element-only Web Component markup (no script). Useful when the host loads
 * the renderer via site-wide code injection (e.g. Ghost Code Injection).
 */
export function buildWebComponentElementSnippet(input: {
  snapshot: EmbedSnapshot;
  version?: string;
}): string {
  const tag = embedElementName(input.version);
  const data = escapeHtmlAttribute(encodeEmbedSnapshot(input.snapshot));
  return [`<${tag}`, `  data="${data}"`, `></${tag}>`].join("\n");
}

/**
 * Live iframe. The framed document is /<publicCode>/<slug>/embed, so later edits to the
 * donation page show up without regenerating this snippet. No parent-page
 * script: hosts that strip scripts still keep a usable height.
 */
export function buildIframeSnippet(input: { src: string; heightPx: number }): string {
  const height = Math.max(1, Math.round(input.heightPx));
  return [
    `<iframe`,
    `  title="Bitcoin donation"`,
    `  loading="lazy"`,
    `  referrerpolicy="no-referrer"`,
    `  allow="clipboard-write"`,
    `  style="width:100%;max-width:100%;border:0;height:${height}px;background:transparent;"`,
    `  src="${escapeHtmlAttribute(input.src)}"`,
    `></iframe>`,
  ].join("\n");
}
