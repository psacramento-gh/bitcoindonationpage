export {
  buildEmbedSnapshot,
  paymentMethodsFromContent,
} from "@/lib/embed/build-snapshot";
export {
  decodeEmbedSnapshot,
  encodeEmbedSnapshot,
  escapeHtmlAttribute,
  escapeHtmlText,
  utf8ToBase64,
} from "@/lib/embed/encode";
export {
  ensureEmbedCustomElement,
  loadEmbedRendererSource,
} from "@/lib/embed/load-renderer";
export {
  buildIframeSnippet,
  buildIframeSrcdoc,
  buildWebComponentElementSnippet,
  buildWebComponentSnippet,
  IFRAME_DEFAULT_HEIGHT_PX,
  IFRAME_RESIZE_MESSAGE_TYPE,
} from "@/lib/embed/snippets";
export {
  DEFAULT_EMBED_OPTIONS,
  type EmbedFormat,
  type EmbedLink,
  type EmbedOptions,
  type EmbedPaymentMethod,
  type EmbedPaymentMethodId,
  type EmbedSnapshot,
} from "@/lib/embed/types";
export {
  EMBED_CUSTOM_ELEMENT,
  EMBED_RENDERER_VERSION,
  embedRendererPath,
  embedRendererUrl,
} from "@/lib/embed/version";
