"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { copyImageBlob } from "@/lib/clipboard";
import type { QrExportMethod } from "@/lib/embed/qr-export";
import {
  downloadBlob,
  QR_EXPORT,
  serializeQrSvgElement,
  svgMarkupToBlob,
  svgMarkupToPngBlob,
} from "@/lib/qr-image";
import { QRCodeSVG } from "qrcode.react";

type FeedbackKind = "copy" | "png" | "svg" | null;

export function QrExportCard({ method }: { method: QrExportMethod }) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [feedback, setFeedback] = useState<FeedbackKind>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  function flash(kind: FeedbackKind) {
    setFeedback(kind);
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setFeedback(null), 2000);
  }

  function readSvgMarkup(): string | null {
    const svg = svgRef.current;
    if (!svg) return null;
    return serializeQrSvgElement(svg);
  }

  async function onCopyQr() {
    const markup = readSvgMarkup();
    if (!markup) {
      toast.error("Unable to copy QR code.");
      return;
    }
    // Pass a Promise into ClipboardItem and start write() inside this click
    // handler so Safari/iOS keeps the user-gesture context (awaiting PNG
    // generation before write() rejects on WebKit).
    try {
      const ok = await copyImageBlob(svgMarkupToPngBlob(markup));
      if (!ok) {
        toast.error("Unable to copy QR code to the clipboard.");
        return;
      }
      flash("copy");
    } catch {
      toast.error("Unable to copy QR code.");
    }
  }

  async function onDownloadPng() {
    const markup = readSvgMarkup();
    if (!markup) {
      toast.error("Unable to download QR code.");
      return;
    }
    try {
      const png = await svgMarkupToPngBlob(markup);
      downloadBlob(png, `${method.downloadBaseName}.png`);
      flash("png");
    } catch {
      toast.error("Unable to download PNG.");
    }
  }

  function onDownloadSvg() {
    const markup = readSvgMarkup();
    if (!markup) {
      toast.error("Unable to download QR code.");
      return;
    }
    downloadBlob(svgMarkupToBlob(markup), `${method.downloadBaseName}.svg`);
    flash("svg");
  }

  return (
    <article className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
      <h3 className="text-base font-medium">{method.title}</h3>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,168px)_minmax(0,1fr)] sm:items-start">
        <div className="flex justify-center sm:justify-start">
          <div className="relative aspect-square w-[168px] max-w-full overflow-hidden rounded-lg bg-white ring-1 ring-black/10">
            <div className="absolute inset-0 p-2">
              <QRCodeSVG
                ref={svgRef}
                value={method.qrValue}
                size={QR_EXPORT.previewSize}
                bgColor={QR_EXPORT.bgColor}
                fgColor={QR_EXPORT.fgColor}
                level={QR_EXPORT.level}
                marginSize={4}
                className="block h-full w-full"
                aria-hidden="true"
              />
            </div>
            <span className="sr-only">QR code for {method.title}</span>
          </div>
        </div>

        <div className="flex flex-col gap-2" aria-live="polite">
          <Button
            type="button"
            variant="outline"
            className="h-11 justify-center"
            onClick={onCopyQr}
          >
            {feedback === "copy" ? "Copied" : "Copy QR code"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-11 justify-center"
            onClick={onDownloadPng}
          >
            {feedback === "png" ? "Downloaded" : "Download PNG"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-11 justify-center"
            onClick={onDownloadSvg}
          >
            {feedback === "svg" ? "Downloaded" : "Download SVG"}
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-muted-foreground">Payment information</p>
        {method.fields.map((field) => (
          <div key={field.id} className="flex min-w-0 flex-col gap-2">
            <label className="text-sm font-medium" htmlFor={`qr-export-${method.id}-${field.id}`}>
              {field.label}
            </label>
            <div className="flex min-w-0 items-center gap-2">
              <input
                id={`qr-export-${method.id}-${field.id}`}
                type="text"
                readOnly
                value={field.value}
                title={field.value}
                className="h-11 min-w-0 flex-1 truncate rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground"
              />
              <CopyButton value={field.value} variant="outline" showCheck resetMs={2000} />
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}
