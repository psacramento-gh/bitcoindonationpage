import {
  encodeEmbedSnapshot,
  escapeHtmlAttribute,
  utf8ToBase64,
} from "@/lib/embed/encode";
import type { EmbedSnapshot } from "@/lib/embed/types";
import {
  EMBED_CUSTOM_ELEMENT,
  EMBED_RENDERER_VERSION,
  embedRendererUrl,
} from "@/lib/embed/version";

export const IFRAME_DEFAULT_HEIGHT_PX = 520;
export const IFRAME_RESIZE_MESSAGE_TYPE = "bdp-embed-resize";

export function buildWebComponentSnippet(input: {
  snapshot: EmbedSnapshot;
  baseUrl: string;
  version?: string;
}): string {
  const version = input.version ?? EMBED_RENDERER_VERSION;
  const data = escapeHtmlAttribute(encodeEmbedSnapshot(input.snapshot));
  const src = escapeHtmlAttribute(embedRendererUrl(input.baseUrl, version));
  return [
    `<${EMBED_CUSTOM_ELEMENT}`,
    `  data="${data}"`,
    `></${EMBED_CUSTOM_ELEMENT}>`,
    `<script src="${src}" async></script>`,
  ].join("\n");
}

/**
 * Element-only Web Component markup (no script). Useful when the host loads
 * the renderer via site-wide code injection (e.g. Ghost Code Injection).
 */
export function buildWebComponentElementSnippet(input: {
  snapshot: EmbedSnapshot;
}): string {
  const data = escapeHtmlAttribute(encodeEmbedSnapshot(input.snapshot));
  return [
    `<${EMBED_CUSTOM_ELEMENT}`,
    `  data="${data}"`,
    `></${EMBED_CUSTOM_ELEMENT}>`,
  ].join("\n");
}

/**
 * Self-contained iframe snippet. Uses a data: URI so the host needs no script
 * tags (important for CMSs like Ghost that strip <script> from HTML cards).
 * An optional resize helper follows; if the CMS strips it, the iframe keeps
 * the fallback height.
 *
 * The resize script binds to the preceding iframe via document.currentScript
 * so pasting the snippet multiple times never collides on a global id.
 */
export function buildIframeSnippet(input: {
  snapshot: EmbedSnapshot;
  rendererSource: string;
  defaultHeightPx?: number;
}): string {
  const height = input.defaultHeightPx ?? IFRAME_DEFAULT_HEIGHT_PX;
  const data = escapeHtmlAttribute(encodeEmbedSnapshot(input.snapshot));
  const srcdoc = buildIframeSrcdoc({
    dataAttr: data,
    rendererSource: input.rendererSource,
  });
  const dataUri = `data:text/html;charset=utf-8;base64,${utf8ToBase64(srcdoc)}`;

  return [
    `<iframe`,
    `  title="Bitcoin donation"`,
    `  loading="lazy"`,
    `  referrerpolicy="no-referrer"`,
    `  allow="clipboard-write"`,
    `  style="width:100%;max-width:100%;border:0;overflow:hidden;height:${height}px;min-height:${height}px;background:transparent;"`,
    `  src="${escapeHtmlAttribute(dataUri)}"`,
    `></iframe>`,
    `<script>`,
    `(function(){`,
    `  var script=document.currentScript;`,
    `  var frame=script&&script.previousElementSibling;`,
    `  if(!frame||frame.tagName!=="IFRAME")return;`,
    `  function onMessage(event){`,
    `    if(event.source!==frame.contentWindow)return;`,
    `    var data=event.data;`,
    `    if(!data||data.type!==${JSON.stringify(IFRAME_RESIZE_MESSAGE_TYPE)})return;`,
    `    var next=Number(data.height);`,
    `    if(!Number.isFinite(next)||next<1)return;`,
    `    frame.style.height=Math.ceil(next)+"px";`,
    `  }`,
    `  window.addEventListener("message",onMessage);`,
    `})();`,
    `</script>`,
  ].join("\n");
}

export function buildIframeSrcdoc(input: {
  dataAttr: string;
  rendererSource: string;
}): string {
  // Strip potential closing script tags from inlined source defensively.
  const safeSource = input.rendererSource.replace(/<\/script/gi, "<\\/script");
  return [
    "<!DOCTYPE html>",
    '<html lang="en">',
    "<head>",
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    "<style>",
    "html,body{margin:0;padding:0;background:transparent;}",
    "body{color-scheme:light dark;}",
    `${EMBED_CUSTOM_ELEMENT}{display:block;width:100%;}`,
    "</style>",
    "</head>",
    "<body>",
    `<${EMBED_CUSTOM_ELEMENT} data="${input.dataAttr}"></${EMBED_CUSTOM_ELEMENT}>`,
    `<script>${safeSource}</script>`,
    "<script>",
    `(function(){`,
    `  var type=${JSON.stringify(IFRAME_RESIZE_MESSAGE_TYPE)};`,
    `  function measure(){`,
    `    var height=Math.max(`,
    `      document.documentElement?document.documentElement.scrollHeight:0,`,
    `      document.body?document.body.scrollHeight:0`,
    `    );`,
    `    if(height>0&&window.parent&&window.parent!==window){`,
    `      window.parent.postMessage({type:type,height:height},"*");`,
    `    }`,
    `  }`,
    `  var scheduled=false;`,
    `  function schedule(){`,
    `    if(scheduled)return;`,
    `    scheduled=true;`,
    `    requestAnimationFrame(function(){scheduled=false;measure();});`,
    `  }`,
    `  window.addEventListener("load",schedule);`,
    `  if(typeof ResizeObserver!=="undefined"){`,
    `    new ResizeObserver(schedule).observe(document.documentElement);`,
    `  }`,
    `  setInterval(schedule,1000);`,
    `  schedule();`,
    `})();`,
    "</script>",
    "</body>",
    "</html>",
  ].join("");
}
