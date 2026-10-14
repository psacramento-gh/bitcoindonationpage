import { describe, expect, it } from "vitest";
import { buildExportText, exportCopyLabel, frameHeightForSnapshot } from "@/lib/embed/export-output";
import { embedFrameHeightPx } from "@/lib/embed/frame-height";
import { DEFAULT_EMBED_OPTIONS, type EmbedSnapshot } from "@/lib/embed/types";

const snapshot: EmbedSnapshot = {
  v: 1,
  methods: [{ id: "lightning", value: "me@example.com" }],
};

describe("embed frame height", () => {
  it("sizes a payments-only embed near the content instead of 520px", () => {
    const height = embedFrameHeightPx({
      methodCount: 1,
      includeAvatar: false,
      includeTitle: false,
      descriptionLength: 0,
      linkCount: 0,
      includeViewFullPage: false,
    });
    expect(height).toBeGreaterThan(360);
    expect(height).toBeLessThan(480);
  });

  it("grows when more payment methods are included", () => {
    const one = frameHeightForSnapshot(snapshot);
    const three = frameHeightForSnapshot({
      ...snapshot,
      methods: [
        { id: "lightning", value: "me@example.com" },
        { id: "silent", value: "sp1qq" },
        { id: "bip47", value: "PM8TJS" },
      ],
    });
    expect(three).toBeGreaterThan(one + 400);
  });
});

describe("export output", () => {
  const origin = "https://bitcoindonationpage.example";
  const publicCode = "7k3m2q";

  it("builds a live iframe without a parent script or min-height", () => {
    const text = buildExportText({
      format: "iframe",
      outputKind: "code",
      linkPresentation: "url",
      origin,
      publicCode,
      slug: "creator",
      snapshot,
      options: DEFAULT_EMBED_OPTIONS,
    });
    expect(text).toContain("<iframe");
    expect(text).toContain(
      'src="https://bitcoindonationpage.example/7k3m2q/creator/embed?avatar=0&amp;title=0&amp;description=0&amp;links=0"'
    );
    expect(text).toContain('allow="clipboard-write"');
    expect(text).not.toContain("min-height");
    expect(text).not.toContain("<script");
    expect(text).not.toContain("data:text/html");
    expect(text).toContain(`height:${frameHeightForSnapshot(snapshot)}px`);
    expect(exportCopyLabel({ format: "iframe", outputKind: "code", linkPresentation: "url" })).toBe(
      "Copy code"
    );
  });

  it("uses the embed URL for Notion", () => {
    const text = buildExportText({
      format: "iframe",
      outputKind: "embed-url",
      linkPresentation: "url",
      origin,
      publicCode,
      slug: "creator",
      snapshot,
      options: {
        ...DEFAULT_EMBED_OPTIONS,
        includeTitle: true,
        includeAvatar: true,
        includeDescription: true,
        includeLinks: true,
      },
    });
    expect(text).toBe("https://bitcoindonationpage.example/7k3m2q/creator/embed");
    expect(exportCopyLabel({ format: "iframe", outputKind: "embed-url", linkPresentation: "url" })).toBe(
      "Copy link"
    );
  });

  it("builds link, HTML, and Markdown badges", () => {
    const shared = {
      format: "link" as const,
      outputKind: "link" as const,
      origin,
      publicCode,
      slug: "creator",
      snapshot,
      options: DEFAULT_EMBED_OPTIONS,
    };
    expect(buildExportText({ ...shared, linkPresentation: "url" })).toBe(
      "https://bitcoindonationpage.example/7k3m2q/creator"
    );
    expect(buildExportText({ ...shared, linkPresentation: "html" })).toContain(
      'href="https://bitcoindonationpage.example/7k3m2q/creator"'
    );
    expect(buildExportText({ ...shared, linkPresentation: "html" })).toContain(
      'src="https://bitcoindonationpage.example/badges/donate.svg"'
    );
    expect(buildExportText({ ...shared, linkPresentation: "markdown" })).toBe(
      "[![Bitcoin donations](https://bitcoindonationpage.example/badges/donate.svg)](https://bitcoindonationpage.example/7k3m2q/creator)"
    );
  });

  it("keeps public URLs on the canonical origin and the renderer on the deployment", () => {
    const canonical = "https://bitcoindonationpage.example";
    const preview = "https://preview.example";
    const shared = {
      linkPresentation: "url" as const,
      origin: canonical,
      rendererOrigin: preview,
      publicCode,
      slug: "creator",
      snapshot,
      options: DEFAULT_EMBED_OPTIONS,
    };

    const iframe = buildExportText({ ...shared, format: "iframe", outputKind: "code" });
    expect(iframe).toContain(`src="${canonical}/7k3m2q/creator/embed`);
    expect(iframe).not.toContain(preview);

    const link = buildExportText({ ...shared, format: "link", outputKind: "link", linkPresentation: "markdown" });
    expect(link).toContain(`${canonical}/7k3m2q/creator`);
    expect(link).toContain(`${canonical}/badges/donate.svg`);
    expect(link).not.toContain(preview);

    const snapshotCode = buildExportText({ ...shared, format: "web-component", outputKind: "code" });
    expect(snapshotCode).toContain(`src="${preview}/embed/v`);
    expect(snapshotCode).not.toContain(`${preview}/7k3m2q/creator`);
  });
});
