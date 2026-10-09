import type { EmbedFormat } from "@/lib/embed/types";

export type FormatPresentation = {
  /** Technical name, shown only under Advanced. */
  name: string;
  /** Short behavior label shown next to the technical name. */
  advancedLabel: string;
  title: string;
  summary: string;
  advancedDescription: string;
  overrideInstruction: string;
};

export const FORMAT_PRESENTATION: Record<EmbedFormat, FormatPresentation> = {
  "web-component": {
    name: "Web Component",
    advancedLabel: "Snapshot",
    title: "Snapshot embed",
    summary:
      "This version is generated from your page as it exists now. If you edit your donation page later, generate new embed code to update it.",
    advancedDescription:
      "Fits naturally into the surrounding website and can inherit some of its styling.",
    overrideInstruction: "Paste this code where your site allows custom HTML.",
  },
  iframe: {
    name: "iframe",
    advancedLabel: "Live",
    title: "Live embed",
    summary: "Changes you make to your donation page automatically appear here.",
    advancedDescription:
      "Keeps the Bitcoin Donation Page appearance and automatically reflects future changes.",
    overrideInstruction: "Paste this iframe where your site allows embedded pages.",
  },
  link: {
    name: "Link / badge",
    advancedLabel: "Link",
    title: "Linked to your page",
    summary:
      "Visitors open your Bitcoin Donation Page when they click the link or badge.",
    advancedDescription:
      "Works almost anywhere, including platforms that do not allow embedded code.",
    overrideInstruction: "Share this link or badge. It opens your public donation page.",
  },
};

export const ADVANCED_FORMATS: EmbedFormat[] = ["web-component", "iframe", "link"];
