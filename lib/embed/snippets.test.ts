import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildIframeSnippet, buildWebComponentSnippet } from "@/lib/embed/snippets";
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
    expect(snippet).toContain("<script src=");
    expect(snippet).not.toContain('type="module"');
  });

  it("points the iframe at the live embed page", () => {
    const snippet = buildIframeSnippet({
      src: "https://bitcoindonationpage.example/creator/embed",
      heightPx: 408,
    });

    expect(snippet).toContain("<iframe");
    expect(snippet).toContain('src="https://bitcoindonationpage.example/creator/embed"');
    expect(snippet).toContain("height:408px");
    expect(snippet).toContain('allow="clipboard-write"');
    expect(snippet).not.toContain("min-height");
    expect(snippet).not.toContain("<script");
    expect(snippet).not.toContain("data:text/html");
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
