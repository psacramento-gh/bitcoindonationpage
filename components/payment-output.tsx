"use client";

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { PaymentQr } from "@/components/payment-qr";
import { fitMiddleTruncate, truncateMiddle } from "@/lib/truncate-middle";

const COLLAPSED_CHAR_BUDGET = 28;

function collapsedFallback(value: string) {
  return value.length > COLLAPSED_CHAR_BUDGET
    ? truncateMiddle(value, COLLAPSED_CHAR_BUDGET)
    : value;
}

function textMeasurer(sample: Element) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return null;
  const style = getComputedStyle(sample);
  context.font = style.font || `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  return (text: string) => context.measureText(text).width;
}

export function PaymentOutput({
  value,
  label,
  actions,
}: {
  value: string;
  label: string;
  actions?: ReactNode;
}) {
  const valueId = useId();
  const rowRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [collapsedText, setCollapsedText] = useState(() => collapsedFallback(value));
  const truncated = collapsedText !== value;

  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return;

    let cancelled = false;
    const fit = () => {
      if (cancelled) return;
      const measure = textMeasurer(row);
      const style = getComputedStyle(row);
      const width =
        row.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      if (!measure || width <= 0) return;
      const next = fitMiddleTruncate(value, (text) => measure(text) <= width - 2);
      setCollapsedText((current) => (current === next ? current : next));
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(row);
    void document.fonts?.ready.then(() => {
      if (!cancelled) fit();
    });
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [value]);

  const showToggle = truncated;

  return (
    <div className="grid min-w-0 gap-4">
      <PaymentQr value={value} label={label} />
      <div
        ref={rowRef}
        className="min-w-0 rounded-lg border border-border bg-muted/30 px-3 py-2.5 font-mono text-[13px] leading-5 font-normal text-foreground"
      >
        <p
          id={valueId}
          className={
            expanded
              ? "break-all select-text"
              : "overflow-hidden whitespace-nowrap select-text"
          }
        >
          {truncated && !expanded ? (
            <>
              <span aria-hidden="true">{collapsedText}</span>
              <span className="sr-only select-none">{value}</span>
            </>
          ) : (
            value
          )}
        </p>
      </div>
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="flex flex-wrap items-start gap-2">
          <CopyButton value={value} variant="default" showCheck resetMs={2000} />
          {actions}
        </div>
        {showToggle ? (
          <button
            type="button"
            className="ml-auto inline-flex h-11 shrink-0 items-center gap-1 rounded-lg px-1 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            aria-expanded={expanded}
            aria-controls={valueId}
            onClick={() => setExpanded((open) => !open)}
          >
            {expanded ? "Hide" : "Show full"}
            {expanded ? (
              <ChevronUpIcon className="size-4" aria-hidden="true" />
            ) : (
              <ChevronDownIcon className="size-4" aria-hidden="true" />
            )}
          </button>
        ) : null}
      </div>
    </div>
  );
}
