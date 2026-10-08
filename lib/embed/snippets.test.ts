import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildIframeSnippet,
  buildWebComponentSnippet,
} from "@/lib/embed/snippets";
import type { EmbedSnapshot } from "@/lib/embed/types";
import {
  EMBED_CUSTOM_ELEMENT,
  EMBED_RENDERER_VERSION,
  embedRendererPath,
} from "@/lib/embed/version";

const snapshot: EmbedSnapshot = {
  v: 1,
  methods: [{ id: "lightning", value: "me@example.com" }],
  viewFullPageUrl: "https://bitcoindonationpage.example/creator",
};

const rendererSource = "export {};\ncustomElements.define('bitcoin-donation-page', class extends HTMLElement {});";

describe("embed snippets", () => {
  it("pins the web component renderer version", () => {
    const snippet = buildWebComponentSnippet({
      snapshot,
      baseUrl: "https://bitcoindonationpage.example",
    });

    expect(snippet).toContain(`<${EMBED_CUSTOM_ELEMENT}`);
    expect(snippet).toContain(
      `src="https://bitcoindonationpage.example${embedRendererPath()}"`
    );
    expect(snippet).toContain(`/embed/v${EMBED_RENDERER_VERSION}.js`);
    expect(snippet).toContain('type="module"');
  });

  it("inlines the renderer for iframe and avoids BDP script requests", () => {
    const snippet = buildIframeSnippet({
      snapshot,
      rendererSource,
    });

    expect(snippet).toContain("<iframe");
    expect(snippet).toContain("srcdoc=");
    expect(snippet).toContain("bdp-embed-resize");
    expect(snippet).not.toMatch(/src=["']https:\/\/bitcoindonationpage\.example\/embed\//);
    // Renderer is HTML-attribute-escaped inside srcdoc.
    expect(snippet).toContain("customElements.define");
    expect(snippet).toContain("bitcoin-donation-page");
  });

  it("matches the published renderer filename to the version constant", () => {
    const published = path.join(
      process.cwd(),
      "public",
      "embed",
      `v${EMBED_RENDERER_VERSION}.js`
    );
    const source = readFileSync(published, "utf8");
    expect(source.length).toBeGreaterThan(1000);
    expect(source).toMatch(/customElements/);
  });
});
