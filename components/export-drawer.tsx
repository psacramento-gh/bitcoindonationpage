"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { PlatformIcon } from "@/components/platform-icons";
import { QrExportCard } from "@/components/qr-export-card";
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
import { Textarea } from "@/components/ui/textarea";
import {
  ADVANCED_FORMATS,
  buildEmbedSnapshot,
  buildExportText,
  DEFAULT_EMBED_OPTIONS,
  donationEmbedUrl,
  embedElementName,
  embedVisibilityQuery,
  escapeHtmlAttribute,
  exportCopyLabel,
  FORMAT_PRESENTATION,
  frameHeightForSnapshot,
  EXPORT_PLATFORMS,
  readCopiedSnapshotFingerprint,
  resolvePlatform,
  snapshotFingerprint,
  writeCopiedSnapshotFingerprint,
  type EmbedFormat,
  type EmbedOptions,
  type LinkPresentation,
  type ResolvedPlatform,
} from "@/lib/embed";
import { encodeEmbedSnapshot } from "@/lib/embed/encode";
import { ensureEmbedCustomElement } from "@/lib/embed/load-renderer";
import type { ExportPlatform } from "@/lib/embed/platforms";
import { qrExportMethodsFromContent } from "@/lib/embed/qr-export";
import type { PageContent } from "@/lib/types";
import { resolvePublicSiteOrigin } from "@/lib/site-url";
import { cn } from "@/lib/utils";

type ExportDrawerProps = {
  page: PageContent;
  pageId: string;
  publicCode: string;
  publicSlug: string;
  hasUnsavedChanges: boolean;
  viewFullPageUrl: string;
  baseUrl: string;
  paymentDetailsConfirmedAt?: Date | null;
  confirmationDueAt?: Date | null;
};

const CONTENT_OPTIONS: {
  key: keyof EmbedOptions;
  label: string;
  hint: string;
}[] = [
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

const LINK_PRESENTATIONS: { id: LinkPresentation; label: string }[] = [
  { id: "url", label: "Link" },
  { id: "html", label: "HTML" },
  { id: "markdown", label: "Markdown" },
];

function deploymentOrigin(fallback: string): string {
  if (typeof window !== "undefined" && window.location.origin) {
    return window.location.origin.replace(/\/$/, "");
  }
  return fallback.replace(/\/$/, "");
}

export function ExportDrawer({
  page,
  pageId,
  publicCode,
  publicSlug,
  hasUnsavedChanges,
  viewFullPageUrl,
  baseUrl,
  paymentDetailsConfirmedAt = null,
  confirmationDueAt = null,
}: ExportDrawerProps) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState<"platforms" | "variants" | "result">("platforms");
  const [leaving, setLeaving] = useState(false);
  const [navigated, setNavigated] = useState(false);
  const shownRef = useRef(shown);
  const stepTimer = useRef<number | null>(null);
  const [platformId, setPlatformId] = useState<string | null>(null);
  const [variantId, setVariantId] = useState<string | null>(null);
  const [formatOverride, setFormatOverride] = useState<EmbedFormat | null>(null);
  const [linkPresentation, setLinkPresentation] = useState<LinkPresentation>("url");
  const [options, setOptions] = useState<EmbedOptions>(DEFAULT_EMBED_OPTIONS);
  const [elementReady, setElementReady] = useState(false);
  const [rendererError, setRendererError] = useState<string | null>(null);
  const [copiedFingerprint, setCopiedFingerprint] = useState<string | null>(null);

  const rendererOrigin = deploymentOrigin(baseUrl);
  const siteOrigin = resolvePublicSiteOrigin(baseUrl);
  const slug = publicSlug || page.slug;
  const platform = EXPORT_PLATFORMS.find((item) => item.id === platformId) ?? null;
  const isQrPaymentDetails = platform?.resultKind === "qr-payment-details";
  const resolved = platformId && !isQrPaymentDetails ? resolvePlatform(platformId, variantId) : null;
  const qrMethods = useMemo(
    () => (isQrPaymentDetails ? qrExportMethodsFromContent(page) : []),
    [isQrPaymentDetails, page]
  );

  const absoluteViewFullPageUrl = useMemo(() => {
    if (/^https?:\/\//i.test(viewFullPageUrl)) return viewFullPageUrl;
    if (!siteOrigin) return viewFullPageUrl;
    const path = viewFullPageUrl.startsWith("/") ? viewFullPageUrl : `/${viewFullPageUrl}`;
    return `${siteOrigin}${path}`;
  }, [viewFullPageUrl, siteOrigin]);

  const snapshot = useMemo(
    () =>
      buildEmbedSnapshot({
        page,
        viewFullPageUrl: absoluteViewFullPageUrl,
        options,
        paymentDetailsConfirmedAt,
        confirmationDueAt,
      }),
    [
      page,
      absoluteViewFullPageUrl,
      options,
      paymentDetailsConfirmedAt,
      confirmationDueAt,
    ]
  );
  const encodedData = useMemo(() => encodeEmbedSnapshot(snapshot), [snapshot]);
  const fingerprint = useMemo(() => snapshotFingerprint(encodedData), [encodedData]);

  const effectiveFormat = formatOverride ?? resolved?.format ?? "web-component";
  const usingRecommendation = formatOverride === null || formatOverride === resolved?.format;
  const outputKind =
    resolved && usingRecommendation
      ? resolved.outputKind
      : effectiveFormat === "link"
        ? "link"
        : "code";
  const presentation = effectiveFormat === "link" ? linkPresentation : "url";
  const snippet = useMemo(() => {
    if (!resolved || !siteOrigin || !publicCode || !slug) return "";
    return buildExportText({
      format: effectiveFormat,
      outputKind,
      linkPresentation: presentation,
      origin: siteOrigin,
      rendererOrigin,
      publicCode,
      slug,
      snapshot,
      options,
    });
  }, [
    resolved,
    siteOrigin,
    rendererOrigin,
    publicCode,
    slug,
    effectiveFormat,
    outputKind,
    presentation,
    snapshot,
    options,
  ]);
  const copyLabel = exportCopyLabel({
    format: effectiveFormat,
    outputKind,
    linkPresentation: presentation,
  });
  const behavior = FORMAT_PRESENTATION[effectiveFormat];
  const instruction =
    resolved && usingRecommendation ? resolved.instruction : behavior.overrideInstruction;
  const visibilityQuery = embedVisibilityQuery(options);
  const embedUrl =
    siteOrigin && publicCode && slug
      ? donationEmbedUrl(siteOrigin, publicCode, slug, visibilityQuery)
      : "";
  const previewEmbedUrl =
    rendererOrigin && publicCode && slug
      ? donationEmbedUrl(rendererOrigin, publicCode, slug, visibilityQuery)
      : embedUrl;
  const stale =
    effectiveFormat === "web-component" &&
    copiedFingerprint !== null &&
    copiedFingerprint !== fingerprint;

  useEffect(() => {
    return () => {
      if (stepTimer.current !== null) window.clearTimeout(stepTimer.current);
    };
  }, []);

  function clearSelection() {
    setPlatformId(null);
    setVariantId(null);
    setFormatOverride(null);
  }

  function animateTo(next: "platforms" | "variants" | "result", after?: () => void) {
    if (stepTimer.current !== null) window.clearTimeout(stepTimer.current);
    if (next === shownRef.current) {
      setLeaving(false);
      after?.();
      return;
    }
    setNavigated(true);
    setLeaving(true);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    stepTimer.current = window.setTimeout(() => {
      shownRef.current = next;
      setShown(next);
      setLeaving(false);
      stepTimer.current = null;
      after?.();
    }, reduce ? 150 : 120);
  }

  useEffect(() => {
    if (!open || shown !== "result" || effectiveFormat !== "web-component") return;
    let cancelled = false;
    ensureEmbedCustomElement()
      .then(() => {
        if (!cancelled) {
          setRendererError(null);
          setElementReady(true);
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setRendererError(error instanceof Error ? error.message : "Unable to load embed preview.");
      });
    return () => {
      cancelled = true;
    };
  }, [open, shown, effectiveFormat]);

  function resetFlow() {
    animateTo("platforms", clearSelection);
  }

  function selectPlatform(next: ExportPlatform) {
    setPlatformId(next.id);
    setVariantId(null);
    setFormatOverride(null);
    setLinkPresentation(next.linkPresentation ?? "url");
    animateTo(next.variants ? "variants" : "result");
  }

  function selectVariant(nextVariantId: string, nextPresentation: LinkPresentation) {
    setVariantId(nextVariantId);
    setFormatOverride(null);
    setLinkPresentation(nextPresentation);
    animateTo("result");
  }

  function rememberSnapshotCopy() {
    if (effectiveFormat !== "web-component") return;
    writeCopiedSnapshotFingerprint(pageId, fingerprint);
    setCopiedFingerprint(fingerprint);
  }

  function toggleOption(key: keyof EmbedOptions, checked: boolean) {
    setOptions((current) => ({ ...current, [key]: checked }));
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (stepTimer.current !== null) {
          window.clearTimeout(stepTimer.current);
          stepTimer.current = null;
        }
        if (next) {
          setLeaving(false);
          shownRef.current = "platforms";
          setShown("platforms");
          clearSelection();
          setCopiedFingerprint(readCopiedSnapshotFingerprint(pageId));
          setOpen(true);
          return;
        }
        setOpen(false);
      }}
    >
      <SheetTrigger render={<Button type="button" variant="outline" className="h-11" />}>
        Export
      </SheetTrigger>
      <SheetContent
        className={cn(
          "w-full gap-0 overflow-y-auto",
          shown === "result" && isQrPaymentDetails ? "sm:max-w-2xl" : "sm:max-w-xl"
        )}
      >
        <SheetHeader>
          <SheetTitle>Export</SheetTitle>
          <SheetDescription>
            Choose where this page will go. Bitcoin Donation Page picks a format that works there.
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-6 px-4 py-4">
          <div
            key={shown}
            className={cn(
              "drawer-step",
              navigated && !leaving && "drawer-step-enter",
              leaving && "is-leaving"
            )}
          >
          {shown === "platforms" ? (
            <section className="flex flex-col gap-3">
              <h2 className="text-base font-medium">Where will you put it?</h2>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {EXPORT_PLATFORMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectPlatform(item)}
                    className="press-tile flex min-h-24 flex-col items-center justify-center gap-2 rounded-xl border border-border bg-background px-2 py-3 text-center text-sm font-medium hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    <PlatformIcon id={item.id} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          {shown === "variants" && platform?.variants ? (
            <section className="flex flex-col gap-3">
              <Button type="button" variant="ghost" className="h-9 w-fit px-2" onClick={resetFlow}>
                Back
              </Button>
              <h2 className="text-base font-medium">{platform.label}</h2>
              <p className="text-sm text-muted-foreground">{platform.variants.question}</p>
              <div className="flex flex-col gap-2">
                {platform.variants.options.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => selectVariant(option.id, option.linkPresentation ?? "url")}
                    className="press-tile rounded-xl border border-border px-3 py-3 text-left hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    <span className="block text-sm font-medium">{option.label}</span>
                    {option.hint ? (
                      <span className="mt-1 block text-xs text-muted-foreground">{option.hint}</span>
                    ) : null}
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          {shown === "result" && isQrPaymentDetails ? (
            <QrPaymentDetailsScreen
              title={platform?.label ?? "QR codes & payment details"}
              instruction={
                platform?.instruction ??
                "Copy or download QR codes and payment strings for each method on your donation page."
              }
              methods={qrMethods}
              onBack={() => animateTo("platforms", clearSelection)}
            />
          ) : null}

          {shown === "result" && resolved ? (
            <ResultScreen
              resolved={resolved}
              behaviorTitle={behavior.title}
              behaviorSummary={behavior.summary}
              instruction={instruction}
              planNote={usingRecommendation ? resolved.planNote : undefined}
              showEmbedUrl={Boolean(usingRecommendation && resolved.showEmbedUrl)}
              embedUrl={embedUrl}
              previewEmbedUrl={previewEmbedUrl}
              emailDelivery={effectiveFormat === "link" && usingRecommendation && resolved.emailDelivery}
              effectiveFormat={effectiveFormat}
              options={options}
              onToggleOption={toggleOption}
              linkPresentation={presentation}
              onLinkPresentation={setLinkPresentation}
              snippet={snippet}
              copyLabel={copyLabel}
              onCopied={rememberSnapshotCopy}
              stale={stale}
              onUseLink={() => {
                setFormatOverride("link");
                setLinkPresentation(resolved.linkPresentation);
              }}
              onFormat={(format) => {
                if (format === resolved.format) {
                  setFormatOverride(null);
                  return;
                }
                setFormatOverride(format);
                if (format === "link") setLinkPresentation(resolved.linkPresentation);
              }}
              elementReady={elementReady}
              rendererError={rendererError}
              encodedData={encodedData}
              previewHeight={frameHeightForSnapshot(snapshot)}
              hasUnsavedChanges={hasUnsavedChanges && effectiveFormat === "iframe"}
              showStaticLifecycleNote={effectiveFormat === "web-component"}
              onBack={() => {
                const nextStep = platform?.variants ? "variants" : "platforms";
                animateTo(nextStep, nextStep === "platforms" ? clearSelection : undefined);
              }}
            />
          ) : null}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function QrPaymentDetailsScreen({
  title,
  instruction,
  methods,
  onBack,
}: {
  title: string;
  instruction: string;
  methods: ReturnType<typeof qrExportMethodsFromContent>;
  onBack: () => void;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Button type="button" variant="ghost" className="h-9 w-fit px-2" onClick={onBack}>
          Back
        </Button>
        <h2 className="text-base font-medium">{title}</h2>
        <p className="text-sm">{instruction}</p>
      </div>

      {methods.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No payment methods are configured on this page yet.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {methods.map((method) => (
            <QrExportCard key={method.id} method={method} />
          ))}
        </div>
      )}
    </div>
  );
}

function ResultScreen({
  resolved,
  behaviorTitle,
  behaviorSummary,
  instruction,
  planNote,
  showEmbedUrl,
  embedUrl,
  previewEmbedUrl,
  emailDelivery,
  effectiveFormat,
  options,
  onToggleOption,
  linkPresentation,
  onLinkPresentation,
  snippet,
  copyLabel,
  onCopied,
  stale,
  onUseLink,
  onFormat,
  elementReady,
  rendererError,
  encodedData,
  previewHeight,
  hasUnsavedChanges,
  showStaticLifecycleNote,
  onBack,
}: {
  resolved: ResolvedPlatform;
  behaviorTitle: string;
  behaviorSummary: string;
  instruction: string;
  planNote?: string;
  showEmbedUrl: boolean;
  embedUrl: string;
  previewEmbedUrl: string;
  emailDelivery: boolean;
  effectiveFormat: EmbedFormat;
  options: EmbedOptions;
  onToggleOption: (key: keyof EmbedOptions, checked: boolean) => void;
  linkPresentation: LinkPresentation;
  onLinkPresentation: (presentation: LinkPresentation) => void;
  snippet: string;
  copyLabel: string;
  onCopied: () => void;
  stale: boolean;
  onUseLink: () => void;
  onFormat: (format: EmbedFormat) => void;
  elementReady: boolean;
  rendererError: string | null;
  encodedData: string;
  previewHeight: number;
  hasUnsavedChanges: boolean;
  showStaticLifecycleNote: boolean;
  onBack: () => void;
}) {
  const heading = resolved.variantLabel
    ? `${resolved.platformLabel} · ${resolved.variantLabel}`
    : resolved.platformLabel;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Button type="button" variant="ghost" className="h-9 w-fit px-2" onClick={onBack}>
          Back
        </Button>
        <h2 className="text-base font-medium">{heading}</h2>
        <p className="text-sm">{instruction}</p>
        {planNote ? <p className="text-sm text-muted-foreground">{planNote}</p> : null}
        {emailDelivery ? (
          <p className="text-sm text-muted-foreground">
            Add the badge or button in the email tool and link it to your public donation page.
            Pasting raw HTML or Markdown into a normal email editor will not create the button.
          </p>
        ) : null}
        {showEmbedUrl ? (
          <p className="text-sm text-muted-foreground break-all">Embed URL: {embedUrl}</p>
        ) : null}
      </div>

      <section className="rounded-xl bg-muted/50 px-3 py-3">
        <h3 className="text-sm font-medium">{behaviorTitle}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{behaviorSummary}</p>
      </section>

      {showStaticLifecycleNote ? (
        <section className="rounded-xl border border-border px-3 py-3">
          <p className="text-sm font-medium">Static embeds are independent copies</p>
          <p className="mt-1 text-sm text-muted-foreground">
            This snippet includes your confirmation deadline and can stop showing payment
            identifiers after that date when the current renderer runs. It cannot be remotely
            revoked. Previously exported snippets may keep displaying payment information until
            you replace them.
          </p>
        </section>
      ) : null}

      {stale ? (
        <section className="rounded-xl border border-border px-3 py-3">
          <p className="text-sm font-medium">Your embedded version may be out of date.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Generate updated code and replace the snippet already on your site. Existing embeds are left unchanged until you paste the new code.
          </p>
          <CopyButton
            value={snippet}
            label="Generate updated code"
            variant="default"
            onCopied={onCopied}
          />
        </section>
      ) : null}

      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-medium">Included content</h3>
        <label className="flex items-start gap-3">
          <Checkbox checked disabled className="mt-0.5" />
          <span className="grid gap-0.5">
            <span className="text-sm font-medium">Payment methods</span>
            <span className="text-xs text-muted-foreground">
              Always included. Your donation page decides which methods exist.
            </span>
          </span>
        </label>
        {CONTENT_OPTIONS.map((option) => (
          <label key={option.key} className="flex cursor-pointer items-start gap-3">
            <Checkbox
              checked={options[option.key]}
              onCheckedChange={(checked) => onToggleOption(option.key, checked === true)}
              className="mt-0.5"
            />
            <span className="grid gap-0.5">
              <span className="text-sm font-medium">{option.label}</span>
              <span className="text-xs text-muted-foreground">{option.hint}</span>
            </span>
          </label>
        ))}
      </section>

      {effectiveFormat === "link" ? (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Link format">
          {LINK_PRESENTATIONS.map((item) => (
            <Button
              key={item.id}
              type="button"
              variant={linkPresentation === item.id ? "default" : "outline"}
              className="h-9"
              aria-pressed={linkPresentation === item.id}
              onClick={() => onLinkPresentation(item.id)}
            >
              {item.label}
            </Button>
          ))}
        </div>
      ) : null}

      {hasUnsavedChanges ? (
        <p className="text-sm text-muted-foreground">
          Save your page first. The live embed shows the saved donation page.
        </p>
      ) : null}

      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-medium">Preview</h3>
        <div className="overflow-hidden rounded-xl bg-background p-3 ring-1 ring-foreground/10">
          {effectiveFormat === "web-component" ? (
            rendererError ? (
              <p className="text-sm text-destructive" role="alert">
                {rendererError}
              </p>
            ) : elementReady ? (
              <div
                dangerouslySetInnerHTML={{
                  __html: `<${embedElementName()} data="${escapeHtmlAttribute(encodedData)}"></${embedElementName()}>`,
                }}
              />
            ) : (
              <p className="text-sm text-muted-foreground">Loading preview…</p>
            )
          ) : effectiveFormat === "iframe" ? (
            <iframe
              title="Embed preview"
              src={previewEmbedUrl}
              allow="clipboard-write"
              className="w-full border-0 bg-transparent"
              style={{ height: previewHeight }}
            />
          ) : linkPresentation === "url" ? (
            <a href={snippet} className="text-sm font-medium underline-offset-4 hover:underline">
              {snippet}
            </a>
          ) : (
            <div dangerouslySetInnerHTML={{ __html: linkPresentation === "html" ? snippet : "" }} />
          )}
          {effectiveFormat === "link" && linkPresentation === "markdown" ? (
            <p className="font-mono text-xs break-all">{snippet}</p>
          ) : null}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="embed-code" className="text-sm font-medium">
            {copyLabel === "Copy link" ? "Link" : "Code"}
          </Label>
          <CopyButton value={snippet} label={copyLabel} onCopied={onCopied} />
        </div>
        <Textarea
          id="embed-code"
          readOnly
          value={snippet}
          className="min-h-40 font-mono text-xs"
          spellCheck={false}
        />
        {effectiveFormat !== "link" ? (
          <button
            type="button"
            className="w-fit text-left text-sm font-medium underline-offset-4 hover:underline"
            onClick={onUseLink}
          >
            Embed not working? Use the link version instead.
          </button>
        ) : null}
      </section>

      <details className="rounded-xl border border-border px-3 py-2">
        <summary className="cursor-pointer text-sm font-medium">Advanced</summary>
        <fieldset className="mt-3 flex flex-col gap-3">
          <legend className="sr-only">Embed format</legend>
          {ADVANCED_FORMATS.map((format) => {
            const detail = FORMAT_PRESENTATION[format];
            return (
              <label key={format} className="flex cursor-pointer items-start gap-3">
                <input
                  type="radio"
                  name="embed-format"
                  className="mt-1"
                  checked={effectiveFormat === format}
                  onChange={() => onFormat(format)}
                />
                <span className="grid gap-0.5">
                  <span className="text-sm font-medium">
                    {detail.name}
                    <span className="ml-2 text-xs font-normal text-muted-foreground">
                      {detail.advancedLabel}
                    </span>
                  </span>
                  <span className="text-xs text-muted-foreground">{detail.advancedDescription}</span>
                  {format === resolved.format ? (
                    <span className="text-xs text-muted-foreground">
                      Recommended for {resolved.platformLabel}
                    </span>
                  ) : null}
                </span>
              </label>
            );
          })}
        </fieldset>
      </details>
    </div>
  );
}
