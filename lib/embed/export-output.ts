import { embedFrameHeightPx } from "@/lib/embed/frame-height";
import {
  buildLinkSnippet,
  donationBadgeUrl,
  donationEmbedUrl,
  embedVisibilityQuery,
  publicDonationUrl,
  type LinkPresentation,
} from "@/lib/embed/links";
import type { ExportOutputKind } from "@/lib/embed/platforms";
import { buildIframeSnippet, buildWebComponentSnippet } from "@/lib/embed/snippets";
import type { EmbedFormat, EmbedOptions, EmbedSnapshot } from "@/lib/embed/types";

export function frameHeightForSnapshot(snapshot: EmbedSnapshot): number {
  return embedFrameHeightPx({
    methodCount: snapshot.methods.length,
    includeAvatar: Boolean(snapshot.hallmarkIdentity),
    includeTitle: Boolean(snapshot.title),
    descriptionLength: snapshot.description?.length ?? 0,
    linkCount: snapshot.links?.length ?? 0,
    includeViewFullPage: Boolean(snapshot.viewFullPageUrl),
  });
}

export function exportCopyLabel(input: {
  format: EmbedFormat;
  outputKind: ExportOutputKind;
  linkPresentation: LinkPresentation;
}): "Copy code" | "Copy link" {
  if (input.outputKind === "embed-url") return "Copy link";
  if (input.format === "link" && input.linkPresentation === "url") return "Copy link";
  return "Copy code";
}

export function buildExportText(input: {
  format: EmbedFormat;
  outputKind: ExportOutputKind;
  linkPresentation: LinkPresentation;
  /** Canonical site origin for public pages, badges, and live embed URLs. */
  origin: string;
  /**
   * Origin that serves the versioned renderer script. Defaults to `origin`.
   * Preview deploys pass the current host so the script matches this build,
   * while public links stay on the configured site.
   */
  rendererOrigin?: string;
  publicCode: string;
  slug: string;
  snapshot: EmbedSnapshot;
  options: EmbedOptions;
}): string {
  const pageUrl = publicDonationUrl(input.origin, input.publicCode, input.slug);
  const embedUrl = donationEmbedUrl(
    input.origin,
    input.publicCode,
    input.slug,
    embedVisibilityQuery(input.options)
  );
  const rendererOrigin = input.rendererOrigin || input.origin;

  if (input.outputKind === "embed-url") return embedUrl;

  if (input.format === "link" || input.outputKind === "link") {
    return buildLinkSnippet({
      presentation: input.linkPresentation,
      pageUrl,
      badgeUrl: donationBadgeUrl(input.origin),
    });
  }

  if (input.format === "iframe") {
    return buildIframeSnippet({
      src: embedUrl,
      heightPx: frameHeightForSnapshot(input.snapshot),
    });
  }

  return buildWebComponentSnippet({
    snapshot: input.snapshot,
    baseUrl: rendererOrigin,
  });
}
