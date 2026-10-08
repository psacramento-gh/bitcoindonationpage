"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  buildEmbedSnapshot,
  buildIframeSnippet,
  buildIframeSrcdoc,
  buildWebComponentSnippet,
  DEFAULT_EMBED_OPTIONS,
  EMBED_CUSTOM_ELEMENT,
  embedRendererPath,
  escapeHtmlAttribute,
  IFRAME_DEFAULT_HEIGHT_PX,
  IFRAME_RESIZE_MESSAGE_TYPE,
  type EmbedFormat,
  type EmbedOptions,
} from "@/lib/embed";
import { encodeEmbedSnapshot } from "@/lib/embed/encode";
import {
  ensureEmbedCustomElement,
  loadEmbedRendererSource,
} from "@/lib/embed/load-renderer";
import type { PageContent } from "@/lib/types";

type ExportDrawerProps = {
  page: PageContent;
  hallmarkIdentity: string;
  viewFullPageUrl: string;
  baseUrl: string;
};

const CONTENT_OPTIONS: {
  key: keyof EmbedOptions;
  label: string;
  hint: string;
}[] = [
  {
    key: "includeAvatar",
    label: "Avatar",
    hint: "Include the page hallmark",
  },
  {
    key: "includeTitle",
    label: "Title",
    hint: "Include the page title",
  },
  {
    key: "includeDescription",
    label: "Description",
    hint: "Include the introduction text",
  },
  {
    key: "includeLinks",
    label: "Links",
    hint: "Include external links (without verification badges)",
  },
  {
    key: "includeViewFullPage",
    label: "View full donation page",
    hint: "Add a link back to the hosted page",
  },
];

function deploymentOrigin(fallback: string): string {
  // Renderer must be loaded from a host that actually serves this version.
  // Prefer the current deployment (preview or production) over NEXT_PUBLIC_APP_URL,
  // which often points at production even on preview deploys.
  if (typeof window !== "undefined" && window.location.origin) {
    return window.location.origin.replace(/\/$/, "");
  }
  return fallback.replace(/\/$/, "");
}

function canonicalOrigin(fallback: string): string {
  if (fallback) return fallback.replace(/\/$/, "");
  if (typeof window !== "undefined") return window.location.origin;
  return "";
}

export function ExportDrawer({
  page,
  hallmarkIdentity,
  viewFullPageUrl,
  baseUrl,
}: ExportDrawerProps) {
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState<EmbedFormat>("web-component");
  const [options, setOptions] = useState<EmbedOptions>(DEFAULT_EMBED_OPTIONS);
  const [rendererSource, setRendererSource] = useState<string | null>(null);
  const [rendererError, setRendererError] = useState<string | null>(null);
  const [elementReady, setElementReady] = useState(false);
  const iframeDomId = `bdp-embed-${useId().replace(/:/g, "")}`;

  const rendererBaseUrl = deploymentOrigin(baseUrl);
  const siteOrigin = canonicalOrigin(baseUrl);
  const absoluteViewFullPageUrl = useMemo(() => {
    if (/^https?:\/\//i.test(viewFullPageUrl)) return viewFullPageUrl;
    if (!siteOrigin) return viewFullPageUrl;
    const path = viewFullPageUrl.startsWith("/")
      ? viewFullPageUrl
      : `/${viewFullPageUrl}`;
    return `${siteOrigin}${path}`;
  }, [viewFullPageUrl, siteOrigin]);

  const snapshot = useMemo(
    () =>
      buildEmbedSnapshot({
        page,
        hallmarkIdentity,
        viewFullPageUrl: absoluteViewFullPageUrl,
        options,
      }),
    [page, hallmarkIdentity, absoluteViewFullPageUrl, options]
  );

  const encodedData = useMemo(() => encodeEmbedSnapshot(snapshot), [snapshot]);

  const snippet = useMemo(() => {
    if (format === "web-component") {
      return buildWebComponentSnippet({
        snapshot,
        baseUrl: rendererBaseUrl || "https://bitcoindonationpage.example",
      });
    }
    if (!rendererSource) {
      return "Loading self-contained iframe code…";
    }
    return buildIframeSnippet({
      snapshot,
      rendererSource,
      frameId: iframeDomId,
    });
  }, [format, snapshot, rendererBaseUrl, rendererSource, iframeDomId]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    Promise.all([
      loadEmbedRendererSource().then((source) => {
        if (cancelled) return;
        setRendererError(null);
        setRendererSource(source);
      }),
      ensureEmbedCustomElement().then(() => {
        if (cancelled) return;
        setRendererError(null);
        setElementReady(true);
      }),
    ]).catch((error: unknown) => {
      if (cancelled) return;
      setRendererError(
        error instanceof Error ? error.message : "Unable to load embed renderer."
      );
    });
    return () => {
      cancelled = true;
    };
  }, [open]);

  function toggleOption(key: keyof EmbedOptions, checked: boolean) {
    setOptions((current) => ({ ...current, [key]: checked }));
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={<Button type="button" variant="outline" className="h-11" />}
      >
        Export
      </SheetTrigger>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>Export embed</SheetTitle>
          <SheetDescription>
            Generate a static snapshot of your donation page to paste into a
            blog or CMS. Regenerating is required to reflect later edits.
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-6 px-4 py-4">
          <section className="flex flex-col gap-3">
            <h3 className="text-sm font-medium">Format</h3>
            <Tabs
              value={format}
              onValueChange={(value) => setFormat(value as EmbedFormat)}
            >
              <TabsList className="h-auto w-full">
                <TabsTrigger value="web-component" className="flex-1 px-3 py-2">
                  Web Component
                  <span className="ml-1 text-xs text-muted-foreground">
                    (recommended)
                  </span>
                </TabsTrigger>
                <TabsTrigger value="iframe" className="flex-1 px-3 py-2">
                  iframe
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <p className="text-xs text-muted-foreground">
              {format === "web-component"
                ? `Loads a version-pinned renderer from ${rendererBaseUrl || ""}${embedRendererPath()}. Requires the host page to allow this <script>. Platforms that strip scripts from HTML blocks (including Ghost) will show nothing — use iframe there, or load the script via site-wide code injection.`
                : "Self-contained data URI iframe. Works in CMSs that strip <script> tags (such as Ghost HTML cards). After pasting, it does not contact Bitcoin Donation Page."}
            </p>
          </section>

          <section className="flex flex-col gap-3">
            <h3 className="text-sm font-medium">Included content</h3>
            <p className="text-xs text-muted-foreground">
              Payment methods are always included.
            </p>
            <div className="flex flex-col gap-3">
              {CONTENT_OPTIONS.map((option) => (
                <label
                  key={option.key}
                  className="flex cursor-pointer items-start gap-3"
                >
                  <Checkbox
                    checked={options[option.key]}
                    onCheckedChange={(checked) =>
                      toggleOption(option.key, checked === true)
                    }
                    className="mt-0.5"
                  />
                  <span className="grid gap-0.5">
                    <span className="text-sm font-medium">{option.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {option.hint}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h3 className="text-sm font-medium">Preview</h3>
            <div className="overflow-hidden rounded-xl bg-background p-3 ring-1 ring-foreground/10">
              {rendererError ? (
                <p className="text-sm text-destructive" role="alert">
                  {rendererError}
                </p>
              ) : format === "web-component" ? (
                elementReady ? (
                  <div
                    dangerouslySetInnerHTML={{
                      __html: `<${EMBED_CUSTOM_ELEMENT} data="${escapeHtmlAttribute(encodedData)}"></${EMBED_CUSTOM_ELEMENT}>`,
                    }}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">Loading preview…</p>
                )
              ) : rendererSource ? (
                <IframePreview
                  encodedData={encodedData}
                  rendererSource={rendererSource}
                />
              ) : (
                <p className="text-sm text-muted-foreground">Loading preview…</p>
              )}
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label htmlFor="embed-code" className="text-sm font-medium">
                Code
              </Label>
              <CopyButton
                value={format === "iframe" && !rendererSource ? "" : snippet}
                label="Copy code"
              />
            </div>
            <Textarea
              id="embed-code"
              readOnly
              value={snippet}
              className="min-h-48 font-mono text-xs"
              spellCheck={false}
            />
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function IframePreview({
  encodedData,
  rendererSource,
}: {
  encodedData: string;
  rendererSource: string;
}) {
  const srcdoc = useMemo(
    () =>
      buildIframeSrcdoc({
        dataAttr: escapeHtmlAttribute(encodedData),
        rendererSource,
      }),
    [encodedData, rendererSource]
  );

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      const data = event.data as { type?: string; height?: number } | null;
      if (!data || data.type !== IFRAME_RESIZE_MESSAGE_TYPE) return;
      const frame = document.getElementById(
        "bdp-export-preview-frame"
      ) as HTMLIFrameElement | null;
      if (!frame || event.source !== frame.contentWindow) return;
      const next = Number(data.height);
      if (!Number.isFinite(next) || next < 1) return;
      frame.style.height = `${Math.ceil(next)}px`;
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <iframe
      id="bdp-export-preview-frame"
      title="Embed preview"
      className="w-full border-0 bg-transparent"
      style={{
        minHeight: IFRAME_DEFAULT_HEIGHT_PX,
        height: IFRAME_DEFAULT_HEIGHT_PX,
      }}
      srcDoc={srcdoc}
    />
  );
}
