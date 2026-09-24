"use client";

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { PaymentQr } from "@/components/payment-qr";
import { fitMiddleTruncate, truncateMiddle } from "@/lib/truncate-middle";

const COLLAPSED_CHAR_BUDGET = 28;
const HEIGHT_TRANSITION = "height 380ms cubic-bezier(0.45, 0, 0.2, 1)";
const COLLAPSED_TEXT_CLASS = "overflow-hidden whitespace-nowrap select-text";
const EXPANDED_TEXT_CLASS = "break-all select-text";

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
  qrValue,
  technicalValue,
  technicalLabel = "BOLT12 offer",
}: {
  value: string;
  label: string;
  actions?: ReactNode;
  /** When set, QR encodes this instead of `value` (e.g. offer behind BIP 353). */
  qrValue?: string;
  /** Optional raw payload shown under Show full / Technical details. */
  technicalValue?: string;
  technicalLabel?: string;
}) {
  const valueId = useId();
  const technicalId = useId();
  const rowRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);
  const pendingHeight = useRef<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [technicalOpen, setTechnicalOpen] = useState(false);
  const [collapsedText, setCollapsedText] = useState(() => collapsedFallback(value));
  const truncated = collapsedText !== value;
  const encodedValue = qrValue ?? value;
  const hasTechnicalDetails = Boolean(technicalValue);

  useLayoutEffect(() => {
    const clip = clipRef.current;
    const from = pendingHeight.current;
    pendingHeight.current = null;
    if (!clip || from == null) return;

    const paragraph = clip.querySelector("p");
    if (!paragraph) return;

    let to = clip.scrollHeight;
    if (!expanded) {
      const priorClass = paragraph.className;
      paragraph.className = COLLAPSED_TEXT_CLASS;
      to = clip.scrollHeight;
      paragraph.className = priorClass;
    }

    const finish = () => {
      clip.style.transition = "";
      if (expanded) {
        clip.style.height = "auto";
        return;
      }
      setRevealed(false);
    };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || Math.abs(to - from) < 1) {
      finish();
      return;
    }

    clip.style.transition = "none";
    clip.style.height = `${from}px`;
    void clip.offsetHeight;
    clip.style.transition = HEIGHT_TRANSITION;
    clip.style.height = `${to}px`;

    let settled = false;
    const settle = () => {
      if (settled) return;
      settled = true;
      clip.removeEventListener("transitionend", onEnd);
      window.clearTimeout(timer);
      finish();
    };
    const onEnd = (event: TransitionEvent) => {
      if (event.propertyName === "height") settle();
    };
    const timer = window.setTimeout(settle, 460);
    clip.addEventListener("transitionend", onEnd);
    return () => {
      clip.removeEventListener("transitionend", onEnd);
      window.clearTimeout(timer);
      if (!settled && pendingHeight.current == null) pendingHeight.current = from;
    };
  }, [expanded]);

  useLayoutEffect(() => {
    const clip = clipRef.current;
    if (!clip || revealed || pendingHeight.current != null) return;
    clip.style.height = "auto";
  }, [revealed]);

  function toggleExpanded() {
    const clip = clipRef.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!clip || reduceMotion) {
      setRevealed(!expanded);
      setExpanded(!expanded);
      return;
    }

    pendingHeight.current = clip.getBoundingClientRect().height;
    if (expanded) {
      setExpanded(false);
      return;
    }
    setRevealed(true);
    setExpanded(true);
  }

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

  const showToggle = truncated && !hasTechnicalDetails;

  return (
    <div className="grid min-w-0 gap-4 md:grid-cols-[280px_minmax(0,1fr)] md:items-center md:gap-6">
      <PaymentQr value={encodedValue} label={label} />
      <div className="grid min-w-0 gap-4">
        <div
          ref={rowRef}
          className="min-w-0 rounded-lg border border-border bg-muted/30 px-3 py-2.5 font-mono text-[13px] leading-5 font-normal text-foreground"
        >
          <div ref={clipRef} className="overflow-hidden">
            <p id={valueId} className={revealed ? EXPANDED_TEXT_CLASS : COLLAPSED_TEXT_CLASS}>
              {truncated && !revealed ? (
                <>
                  <span aria-hidden="true">{collapsedText}</span>
                  <span className="sr-only select-none">{value}</span>
                </>
              ) : (
                value
              )}
            </p>
          </div>
        </div>
        <div className="flex w-full min-w-0 flex-wrap items-start gap-x-3 gap-y-2">
          <CopyButton value={value} variant="default" showCheck resetMs={2000} />
          {actions}
          {showToggle ? (
            <button
              type="button"
              className="ml-auto inline-flex h-11 shrink-0 items-center gap-1 rounded-lg px-1 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
              aria-expanded={expanded}
              aria-controls={valueId}
              onClick={toggleExpanded}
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
        {hasTechnicalDetails && technicalValue ? (
          <Collapsible.Root open={technicalOpen} onOpenChange={setTechnicalOpen}>
            <Collapsible.Trigger className="inline-flex h-11 items-center gap-1 rounded-lg text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
              {technicalOpen ? "Hide technical details" : "Show full / Technical details"}
              <ChevronDownIcon
                aria-hidden="true"
                className="size-4 shrink-0 transition-transform duration-[380ms] ease-[cubic-bezier(0.45,0,0.2,1)] motion-reduce:transition-none in-data-[panel-open]:rotate-180"
              />
            </Collapsible.Trigger>
            <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-[380ms] ease-[cubic-bezier(0.45,0,0.2,1)] motion-reduce:transition-none data-ending-style:h-0 data-starting-style:h-0 [&[hidden]:not([hidden='until-found'])]:hidden">
              <div className="grid gap-3 pt-3">
                <p className="text-xs font-medium text-muted-foreground">{technicalLabel}</p>
                <div
                  id={technicalId}
                  className="min-w-0 rounded-lg border border-border bg-muted/30 px-3 py-2.5 font-mono text-[13px] leading-5 break-all text-foreground"
                >
                  {technicalValue}
                </div>
                <CopyButton value={technicalValue} label="Copy offer" variant="outline" showCheck resetMs={2000} />
              </div>
            </Collapsible.Panel>
          </Collapsible.Root>
        ) : null}
      </div>
    </div>
  );
}
