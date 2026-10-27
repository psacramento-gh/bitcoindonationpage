import type { EmbedFormat } from "@/lib/embed/types";

export type LinkPresentation = "url" | "html" | "markdown";

export type ExportOutputKind = "code" | "link" | "embed-url";

export type PlatformVariant = {
  id: string;
  label: string;
  hint?: string;
  format: EmbedFormat;
  instruction: string;
  planNote?: string;
  outputKind: ExportOutputKind;
  linkPresentation?: LinkPresentation;
  /** Newsletter and email tools cannot run an embed. */
  emailDelivery?: boolean;
  /** Mention the bare embed URL in addition to iframe code. */
  showEmbedUrl?: boolean;
};

export type ExportResultKind = "embed" | "qr-payment-details";

export type ExportPlatform = {
  id: string;
  label: string;
  /** Defaults to embed snippet/link export when omitted. */
  resultKind?: ExportResultKind;
  format?: EmbedFormat;
  instruction?: string;
  planNote?: string;
  outputKind?: ExportOutputKind;
  linkPresentation?: LinkPresentation;
  emailDelivery?: boolean;
  showEmbedUrl?: boolean;
  variants?: {
    question: string;
    options: PlatformVariant[];
  };
};

export type ResolvedPlatform = {
  platformId: string;
  platformLabel: string;
  variantId: string | null;
  variantLabel: string | null;
  format: EmbedFormat;
  instruction: string;
  planNote?: string;
  outputKind: ExportOutputKind;
  linkPresentation: LinkPresentation;
  emailDelivery: boolean;
  showEmbedUrl: boolean;
};

/**
 * Destinations shown in Export. Order is the grid order.
 * "QR codes & payment details" stays last. Recommendations live here so they
 * can change without rewriting the drawer.
 */
export const EXPORT_PLATFORMS: ExportPlatform[] = [
  {
    id: "wordpress",
    label: "WordPress",
    variants: {
      question: "Which WordPress site is this?",
      options: [
        {
          id: "self-hosted",
          label: "Self-hosted",
          hint: "Your own WordPress install",
          format: "web-component",
          instruction: "Paste into a Custom HTML block.",
          outputKind: "code",
        },
        {
          id: "wpcom-free",
          label: "WordPress.com Free",
          hint: "Custom code is not available",
          format: "link",
          instruction:
            "Custom scripts and iframes are restricted. Share the link or badge instead.",
          planNote: "WordPress.com Free blocks custom scripts and iframes.",
          outputKind: "link",
          linkPresentation: "url",
        },
        {
          id: "wpcom-custom",
          label: "WordPress.com with custom code",
          hint: "A plan that allows Custom HTML",
          format: "web-component",
          instruction: "Paste into a Custom HTML block.",
          planNote: "Requires a WordPress.com plan that allows custom code.",
          outputKind: "code",
        },
      ],
    },
  },
  {
    id: "ghost",
    label: "Ghost",
    variants: {
      question: "Where in Ghost will you put it?",
      options: [
        {
          id: "website",
          label: "Website, post, or page",
          format: "iframe",
          instruction: "Add an HTML card and paste this code.",
          outputKind: "code",
        },
        {
          id: "newsletter",
          label: "Newsletter or email",
          format: "link",
          instruction:
            "Email clients do not support interactive iframe or JavaScript embeds reliably. Add a linked button or badge in your email tool and point it at your public donation page.",
          outputKind: "link",
          linkPresentation: "url",
          emailDelivery: true,
        },
      ],
    },
  },
  {
    id: "substack",
    label: "Substack",
    format: "link",
    instruction:
      "Custom HTML and iframe embeds are not supported. Share the link or badge instead.",
    outputKind: "link",
    linkPresentation: "url",
  },
  {
    id: "webflow",
    label: "Webflow",
    format: "web-component",
    instruction: "Paste into an Embed element.",
    outputKind: "code",
  },
  {
    id: "wix",
    label: "Wix",
    format: "iframe",
    instruction: "Use Embed HTML and paste this code, or use Embed a Site and paste the embed URL.",
    outputKind: "code",
    showEmbedUrl: true,
  },
  {
    id: "squarespace",
    label: "Squarespace",
    format: "web-component",
    instruction:
      "Use a Code Block and paste this code. If the block removes it, open Advanced and choose the live embed.",
    outputKind: "code",
  },
  {
    id: "notion",
    label: "Notion",
    format: "iframe",
    instruction:
      "Add an Embed block in Notion and paste this URL. If embedding fails, use the public page link instead.",
    outputKind: "embed-url",
  },
  {
    id: "carrd",
    label: "Carrd",
    format: "web-component",
    instruction: "Paste into an Embed element.",
    planNote: "Carrd only runs custom embeds on a compatible paid plan.",
    outputKind: "code",
  },
  {
    id: "github",
    label: "GitHub README",
    format: "link",
    instruction: "Paste this Markdown into your README.",
    outputKind: "link",
    linkPresentation: "markdown",
  },
  {
    id: "static",
    label: "Static site",
    format: "web-component",
    instruction:
      "Add this code to your page template or component. This covers Hugo, Jekyll, plain HTML, Astro, and Next.js.",
    outputKind: "code",
  },
  {
    id: "docs",
    label: "Documentation site",
    format: "iframe",
    instruction:
      "Add this code to your page. This covers Docusaurus MDX and MkDocs HTML or Markdown.",
    outputKind: "code",
  },
  {
    id: "other",
    label: "QR codes & payment details",
    resultKind: "qr-payment-details",
    instruction:
      "Copy or download QR codes and payment strings for each method on your donation page.",
  },
];

export function platformById(id: string): ExportPlatform | undefined {
  return EXPORT_PLATFORMS.find((platform) => platform.id === id);
}

export function resolvePlatform(
  platformId: string,
  variantId?: string | null
): ResolvedPlatform | null {
  const platform = platformById(platformId);
  if (!platform) return null;

  if (platform.variants) {
    const variant =
      platform.variants.options.find((option) => option.id === variantId) ?? null;
    if (!variant) return null;
    return {
      platformId: platform.id,
      platformLabel: platform.label,
      variantId: variant.id,
      variantLabel: variant.label,
      format: variant.format,
      instruction: variant.instruction,
      planNote: variant.planNote,
      outputKind: variant.outputKind,
      linkPresentation: variant.linkPresentation ?? "url",
      emailDelivery: variant.emailDelivery ?? false,
      showEmbedUrl: variant.showEmbedUrl ?? false,
    };
  }

  if (!platform.format || !platform.instruction || !platform.outputKind) return null;
  return {
    platformId: platform.id,
    platformLabel: platform.label,
    variantId: null,
    variantLabel: null,
    format: platform.format,
    instruction: platform.instruction,
    planNote: platform.planNote,
    outputKind: platform.outputKind,
    linkPresentation: platform.linkPresentation ?? "url",
    emailDelivery: platform.emailDelivery ?? false,
    showEmbedUrl: platform.showEmbedUrl ?? false,
  };
}
