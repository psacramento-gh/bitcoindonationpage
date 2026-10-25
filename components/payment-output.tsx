"use client";

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { PaynymAvatar } from "@/components/paynym-avatar";
import { PaymentQr } from "@/components/payment-qr";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { paynymAvatarUrl, paynymProfileUrl } from "@/lib/paynym";
import { fitMiddleTruncate, truncateMiddle } from "@/lib/truncate-middle";

const COLLAPSED_CHAR_BUDGET = 28;
const HEIGHT_TRANSITION = "height 380ms cubic-bezier(0.45, 0, 0.2, 1)";
const COLLAPSED_TEXT_CLASS = "overflow-hidden whitespace-nowrap select-text";
const EXPANDED_TEXT_CLASS = "break-all select-text";
/** Tailwind `md` — always show full payment values at this width and up. */
const DESKTOP_MQ = "(min-width: 768px)";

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

function PaymentValuePanel({
  value,
  label,
  actions,
  compact = false,
  showQr = true,
  avatarUrl = null,
  avatarAlt = "PayNym avatar",
  avatarHref = null,
}: {
  value: string;
  label: string;
  actions?: ReactNode;
  compact?: boolean;
  showQr?: boolean;
  avatarUrl?: string | null;
  avatarAlt?: string;
  avatarHref?: string | null;
}) {
  const valueId = useId();
  const measureRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);
  const pendingHeight = useRef<number | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [collapsedText, setCollapsedText] = useState(() => collapsedFallback(value));
  const truncated = collapsedText !== value;

  // Desktop: always show the full value with no collapse control.
  // Mobile stays truncated until the user expands.
  useLayoutEffect(() => {
    const mq = window.matchMedia(DESKTOP_MQ);
    const sync = () => {
      const desktop = mq.matches;
      setIsDesktop(desktop);
      if (desktop) {
        setExpanded(true);
        setRevealed(true);
        return;
      }
      setExpanded(false);
      setRevealed(false);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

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
    const slot = measureRef.current;
    if (!slot) return;

    let cancelled = false;
    const fit = () => {
      if (cancelled) return;
      const sample = slot.querySelector("p") ?? slot;
      const measure = textMeasurer(sample);
      const width = slot.clientWidth;
      if (!measure || width <= 0) return;
      const next = fitMiddleTruncate(value, (text) => measure(text) <= width - 2);
      setCollapsedText((current) => (current === next ? current : next));
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(slot);
    void document.fonts?.ready.then(() => {
      if (!cancelled) fit();
    });
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [value]);

  const showToggle = truncated && !isDesktop;
  const avatarSize = compact ? 36 : 40;
  const valueField = (
    <div
      className="flex min-w-0 items-center gap-2 rounded-lg border border-border bg-muted/30 px-2.5 py-2 font-mono text-[13px] leading-5 font-normal text-foreground sm:gap-2.5 sm:px-3 sm:py-2.5"
    >
      {avatarUrl ? (
        <PaynymAvatar
          src={avatarUrl}
          alt={avatarAlt}
          size={avatarSize}
          href={avatarHref}
        />
      ) : null}
      <div ref={measureRef} className="min-w-0 flex-1">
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
    </div>
  );
  const expandToggle = showToggle ? (
    <button
      type="button"
      className="justify-self-end inline-flex items-center gap-1 rounded-md px-0.5 py-0.5 text-[12px] leading-4 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      aria-expanded={expanded}
      aria-controls={valueId}
      onClick={toggleExpanded}
    >
      {expanded ? "Show less" : "Show full"}
      {expanded ? (
        <ChevronUpIcon className="size-3.5" aria-hidden="true" />
      ) : (
        <ChevronDownIcon className="size-3.5" aria-hidden="true" />
      )}
    </button>
  ) : null;
  const textColumn = (
    <div className="grid min-w-0 gap-4">
      <div className="grid min-w-0 gap-1.5">
        {valueField}
        {expandToggle}
      </div>
      <div className="flex w-full min-w-0 flex-wrap items-start gap-x-3 gap-y-2">
        <CopyButton value={value} variant="default" showCheck resetMs={2000} />
        {actions}
      </div>
    </div>
  );

  if (!showQr) {
    return textColumn;
  }

  return (
    <div
      className={
        compact
          ? "grid min-w-0 gap-3 @min-[16rem]:grid-cols-[168px_minmax(0,1fr)] @min-[16rem]:items-start"
          : "grid min-w-0 gap-4 md:grid-cols-[280px_minmax(0,1fr)] md:items-start md:gap-6"
      }
    >
      <PaymentQr value={value} label={label} compact={compact} />
      {textColumn}
    </div>
  );
}

export type PaymentDualMode = "bolt12" | "bip47";

export function PaymentOutput({
  value,
  label,
  actions,
  rawOffer,
  dualMode = "bolt12",
  compact = false,
}: {
  value: string;
  label: string;
  actions?: ReactNode;
  /**
   * Secondary representation (BOLT12 offer or BIP47 payment code).
   * When set and different from `value`, enables dual-tab display.
   */
  rawOffer?: string;
  /**
   * `bolt12`: tabs switch text + QR together.
   * `bip47`: QR stays outside tabs on the payment code; tabs only switch copy/text.
   */
  dualMode?: PaymentDualMode;
  compact?: boolean;
}) {
  const hasBothRepresentations = Boolean(rawOffer && rawOffer !== value);

  if (!hasBothRepresentations) {
    const bip47Avatar =
      dualMode === "bip47" ? paynymAvatarUrl(value) : null;
    return (
      <PaymentValuePanel
        value={value}
        label={label}
        actions={actions}
        compact={compact}
        avatarUrl={bip47Avatar}
        avatarAlt="PayNym avatar for this BIP47 payment code"
        avatarHref={dualMode === "bip47" ? paynymProfileUrl(value) : null}
      />
    );
  }

  if (dualMode === "bip47") {
    const paymentCode = rawOffer!;
    const avatarSrc = paynymAvatarUrl(paymentCode);
    const avatarAlt = `PayNym avatar for ${value}`;
    return (
      <Tabs defaultValue="paynym" className="grid min-w-0 gap-4">
        <TabsList className="w-full max-w-md">
          <TabsTrigger value="paynym">PayNym</TabsTrigger>
          <TabsTrigger value="code">Raw payment code</TabsTrigger>
        </TabsList>
        <div
          className={
            compact
              ? "grid min-w-0 gap-3 @min-[16rem]:grid-cols-[168px_minmax(0,1fr)] @min-[16rem]:items-start"
              : "grid min-w-0 gap-4 md:grid-cols-[280px_minmax(0,1fr)] md:items-start md:gap-6"
          }
        >
          <div className="grid gap-2">
            <PaymentQr value={paymentCode} label={`${label} payment code`} compact={compact} />
            <p className="text-center text-xs text-muted-foreground md:text-left">
              QR uses BIP47 payment code
            </p>
          </div>
          <div className="grid min-w-0">
            <TabsContent value="paynym" className="min-w-0 outline-none">
              <PaymentValuePanel
                value={value}
                label={label}
                actions={actions}
                compact={compact}
                showQr={false}
                avatarUrl={avatarSrc}
                avatarAlt={avatarAlt}
                avatarHref={paynymProfileUrl(value)}
              />
            </TabsContent>
            <TabsContent value="code" className="min-w-0 outline-none">
              <PaymentValuePanel
                value={paymentCode}
                label={label}
                actions={actions}
                compact={compact}
                showQr={false}
              />
            </TabsContent>
          </div>
        </div>
      </Tabs>
    );
  }

  return (
    <Tabs defaultValue="address" className="grid min-w-0 gap-4">
      <TabsList className="w-full max-w-md">
        <TabsTrigger value="address">Human Readable Address</TabsTrigger>
        <TabsTrigger value="offer">Raw BOLT12 offer</TabsTrigger>
      </TabsList>
      <TabsContent value="address" className="min-w-0 outline-none">
        <PaymentValuePanel value={value} label={label} actions={actions} compact={compact} />
      </TabsContent>
      <TabsContent value="offer" className="min-w-0 outline-none">
        <PaymentValuePanel value={rawOffer!} label={label} actions={actions} compact={compact} />
      </TabsContent>
    </Tabs>
  );
}
