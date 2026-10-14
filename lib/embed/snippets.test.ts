import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildIframeSnippet, buildWebComponentSnippet } from "@/lib/embed/snippets";
import type { EmbedSnapshot } from "@/lib/embed/types";
import {
  EMBED_CUSTOM_ELEMENT,
  EMBED_ELEMENT_NAME,
  EMBED_RENDERER_VERSION,
  embedElementName,
  embedRendererPath,
} from "@/lib/embed/version";

const snapshot: EmbedSnapshot = {
  v: 1,
  methods: [{ id: "lightning", value: "me@example.com" }],
  viewFullPageUrl: "https://bitcoindonationpage.example/7k3m2q/creator",
};

describe("embed snippets", () => {
  it("pins the web component renderer version", () => {
    const snippet = buildWebComponentSnippet({
      snapshot,
      baseUrl: "https://bitcoindonationpage.example",
    });

    const tag = embedElementName();
    expect(tag).toBe(EMBED_ELEMENT_NAME);
    expect(tag).toBe(`bitcoin-donation-page-v${EMBED_RENDERER_VERSION.replaceAll(".", "-")}`);
    expect(tag).not.toBe(EMBED_CUSTOM_ELEMENT);
    expect(snippet).toContain(`<${tag}`);
    expect(snippet).toContain(`</${tag}>`);
    expect(snippet).toContain(
      `src="https://bitcoindonationpage.example${embedRendererPath()}"`
    );
    expect(snippet).toContain(`/embed/v${EMBED_RENDERER_VERSION}.js`);
    expect(snippet).toContain("<script src=");
    expect(snippet).not.toContain('type="module"');
  });

  it("points the iframe at the live embed page", () => {
    const snippet = buildIframeSnippet({
      src: "https://bitcoindonationpage.example/7k3m2q/creator/embed",
      heightPx: 408,
    });

    expect(snippet).toContain("<iframe");
    expect(snippet).toContain('src="https://bitcoindonationpage.example/7k3m2q/creator/embed"');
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
    expect(source).toContain(embedElementName());
    expect(source).toMatch(/customElements/);

    const legacy = readFileSync(
      path.join(process.cwd(), "public", "embed", "v1.0.3.js"),
      "utf8"
    );
    expect(legacy).toContain(EMBED_CUSTOM_ELEMENT);
    expect(legacy).not.toContain(`${EMBED_CUSTOM_ELEMENT}-v`);
  });

  it("keeps each renderer version on its own custom element", () => {
    const current = buildWebComponentSnippet({
      snapshot,
      baseUrl: "https://bitcoindonationpage.example",
      version: "1.0.5",
    });
    const older = buildWebComponentSnippet({
      snapshot,
      baseUrl: "https://bitcoindonationpage.example",
      version: "1.0.3",
    });
    expect(current).toContain("<bitcoin-donation-page-v1-0-5");
    expect(current).toContain("/embed/v1.0.5.js");
    expect(older).toContain("<bitcoin-donation-page\n");
    expect(older).not.toContain("bitcoin-donation-page-v");
    expect(embedElementName("1.0.5")).toBe("bitcoin-donation-page-v1-0-5");
    expect(embedElementName("1.0.5")).not.toBe(embedElementName("1.0.4"));
  });
});
