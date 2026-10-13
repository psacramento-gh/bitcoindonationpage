"use client";

import { useEffect, useRef, useState } from "react";
import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronDownIcon } from "lucide-react";
import { Field, TextField } from "@/components/form-fields";
import { MethodMeta } from "@/components/method-meta";
import { MethodPanel } from "@/components/method-panel";
import { PaynymAvatar } from "@/components/paynym-avatar";
import { Switch } from "@/components/ui/switch";
import { parsePaynym, paynymAvatarUrl, paynymProfileUrl } from "@/lib/paynym";
import { PAYMENT_METHODS } from "@/lib/payment-methods";
import { validateBip47PaymentCode } from "@/lib/validation";

const RESOLVE_DEBOUNCE_MS = 450;

type Bip47EditorProps = {
  enabled: boolean;
  onEnabled: (enabled: boolean) => void;
  paynym: string;
  onPaynym: (value: string) => void;
  resolvedPaynym: string;
  onResolvedPaynym: (value: string) => void;
  paymentCode: string;
  onPaymentCode: (value: string) => void;
  paynymError?: string;
  paymentCodeError?: string;
  enableLabel: string;
  toggleId: string;
  onResolvingChange?: (resolving: boolean) => void;
};

export function Bip47Editor({
  enabled,
  onEnabled,
  paynym,
  onPaynym,
  resolvedPaynym,
  onResolvedPaynym,
  paymentCode,
  onPaymentCode,
  paynymError,
  paymentCodeError,
  enableLabel,
  toggleId,
  onResolvingChange,
}: Bip47EditorProps) {
  const method = PAYMENT_METHODS.bip47;
  const paymentCodeFieldId = `${toggleId}-payment-code`;
  const [pasteOpen, setPasteOpen] = useState(
    () => Boolean(paymentCode.trim()) && !paynym.trim()
  );
  const [resolving, setResolving] = useState(false);
  const [resolveSuccess, setResolveSuccess] = useState(
    () =>
      Boolean(paynym.trim()) &&
      paynym.trim() === resolvedPaynym.trim() &&
      validateBip47PaymentCode(paymentCode).ok
  );
  const [resolveError, setResolveError] = useState<string | null>(null);
  const resolveSeq = useRef(0);
  const debounceTimer = useRef<number | null>(null);

  useEffect(() => {
    onResolvingChange?.(resolving);
  }, [onResolvingChange, resolving]);

  useEffect(() => {
    return () => {
      if (debounceTimer.current !== null) {
        window.clearTimeout(debounceTimer.current);
        debounceTimer.current = null;
      }
      resolveSeq.current += 1;
      onResolvingChange?.(false);
    };
  }, [onResolvingChange]);

  function clearDebounce() {
    if (debounceTimer.current !== null) {
      window.clearTimeout(debounceTimer.current);
      debounceTimer.current = null;
    }
  }

  function scheduleResolve(paynymValue: string) {
    clearDebounce();
    const parsed = parsePaynym(paynymValue);
    if (!parsed.ok) {
      resolveSeq.current += 1;
      setResolving(false);
      setResolveSuccess(false);
      setResolveError(null);
      return;
    }

    if (
      parsed.paynym === resolvedPaynym.trim() &&
      validateBip47PaymentCode(paymentCode).ok
    ) {
      // Invalidate any in-flight lookup for a different PayNym (e.g. A→B→A)
      // so a late B response cannot overwrite this cached success.
      resolveSeq.current += 1;
      setResolveSuccess(true);
      setResolveError(null);
      setResolving(false);
      return;
    }

    const seq = ++resolveSeq.current;
    setResolving(true);
    setResolveSuccess(false);
    setResolveError(null);

    debounceTimer.current = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/paynym/resolve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paynym: parsed.paynym }),
        });
        const data = (await response.json()) as {
          paynym?: string;
          paymentCode?: string;
          error?: string;
        };
        if (seq !== resolveSeq.current) return;
        if (!response.ok || !data.paynym || !data.paymentCode) {
          setResolveSuccess(false);
          setResolveError(
            data.error ||
              "We couldn't find this PayNym. Check the name or paste the BIP47 payment code instead."
          );
          return;
        }
        // Replace the canonical pair only after a successful resolution.
        onResolvedPaynym(data.paynym);
        onPaymentCode(data.paymentCode);
        onPaynym(data.paynym);
        setResolveSuccess(true);
        setResolveError(null);
      } catch {
        if (seq !== resolveSeq.current) return;
        setResolveSuccess(false);
        setResolveError(
          "PayNym lookup is temporarily unavailable. You can still paste the BIP47 payment code directly."
        );
      } finally {
        if (seq === resolveSeq.current) setResolving(false);
      }
    }, RESOLVE_DEBOUNCE_MS);
  }

  function openPastePaymentCode(open: boolean) {
    setPasteOpen(open);
    clearDebounce();
    resolveSeq.current += 1;
    setResolving(false);
    setResolveError(null);
    if (open) {
      // Expanding must not wipe a successfully resolved PayNym — users often
      // open this panel just to inspect the found payment code. Switching to
      // the raw path happens when they edit the payment code field.
      const stillResolved =
        Boolean(paynym.trim()) &&
        paynym.trim() === resolvedPaynym.trim() &&
        validateBip47PaymentCode(paymentCode).ok;
      setResolveSuccess(stillResolved);
      return;
    }

    // Collapsing: if this was raw-only paste (no PayNym), drop the code like
    // BOLT12 drops the offer when leaving paste mode. Keep a resolved pair.
    if (!paynym.trim()) {
      onPaymentCode("");
      onResolvedPaynym("");
      setResolveSuccess(false);
    }
  }

  function handlePaynymChange(value: string) {
    if (pasteOpen) setPasteOpen(false);
    setResolveSuccess(false);
    setResolveError(null);
    // Keep the previous payment code until a new lookup succeeds; mark stale via
    // paynym !== resolvedPaynym so save stays blocked for the new input.
    onPaynym(value);
    scheduleResolve(value);
  }

  function handlePaymentCodeChange(value: string) {
    clearDebounce();
    setResolveSuccess(false);
    setResolveError(null);
    // Editing the payment code means using the raw path instead of PayNym.
    if (paynym.trim()) {
      onPaynym("");
    }
    onResolvedPaynym("");
    onPaymentCode(value);
  }

  function handleEnabled(next: boolean) {
    clearDebounce();
    resolveSeq.current += 1;
    setResolving(false);
    setResolveSuccess(false);
    setResolveError(null);
    onEnabled(next);
  }

  const addressError = paynymError || resolveError || undefined;
  const showSuccess =
    enabled &&
    !pasteOpen &&
    resolveSuccess &&
    !addressError &&
    paynym.trim() === resolvedPaynym.trim() &&
    Boolean(paymentCode.trim()) &&
    validateBip47PaymentCode(paymentCode).ok;
  const successAvatarUrl = showSuccess ? paynymAvatarUrl(paymentCode) : null;

  return (
    <div className="rounded-xl p-4 ring-1 ring-foreground/10">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={toggleId} className="text-sm font-medium">
          {enableLabel}
        </label>
        <Switch id={toggleId} checked={enabled} onCheckedChange={handleEnabled} />
      </div>
      <MethodPanel open={enabled}>
        <MethodMeta method={method} />
        <div className="grid gap-2">
          <TextField
            id={`${toggleId}-paynym`}
            label="PayNym"
            value={paynym}
            onChange={handlePaynymChange}
            error={addressError}
            placeholder="+example123"
            hint={
              addressError
                ? undefined
                : "Recommended. We'll resolve this PayNym and find the BIP47 payment code behind it."
            }
            autoComplete="off"
          />
          {resolving && !addressError ? (
            <p className="text-sm text-muted-foreground" aria-live="polite">
              Resolving PayNym…
            </p>
          ) : null}
          {showSuccess ? (
            <div className="flex items-center gap-3" aria-live="polite">
              {successAvatarUrl ? (
                <PaynymAvatar
                  src={successAvatarUrl}
                  alt={`PayNym avatar for ${paynym.trim()}`}
                  size={48}
                  href={paynymProfileUrl(paynym.trim())}
                />
              ) : null}
              <p className="text-sm text-foreground">✓ BIP47 payment code found</p>
            </div>
          ) : null}
        </div>
        <Collapsible.Root open={pasteOpen} onOpenChange={openPastePaymentCode}>
          <Collapsible.Trigger className="flex w-full items-center justify-between gap-3 rounded-lg text-left text-sm font-medium text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
            Paste BIP47 payment code instead
            <ChevronDownIcon
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground transition-transform duration-[380ms] ease-[cubic-bezier(0.45,0,0.2,1)] motion-reduce:transition-none in-data-[panel-open]:rotate-180"
            />
          </Collapsible.Trigger>
          <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-[380ms] ease-[cubic-bezier(0.45,0,0.2,1)] motion-reduce:transition-none data-ending-style:h-0 data-starting-style:h-0 [&[hidden]:not([hidden='until-found'])]:hidden">
            <div className="pt-4">
              <Field
                id={paymentCodeFieldId}
                label="BIP47 payment code"
                hint="Raw reusable BIP47 payment code from your wallet."
                error={paymentCodeError}
              >
                <textarea
                  id={paymentCodeFieldId}
                  value={paymentCode}
                  onChange={(event) => handlePaymentCodeChange(event.target.value)}
                  placeholder={method.placeholder}
                  aria-invalid={Boolean(paymentCodeError)}
                  className="min-h-24 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 font-mono text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </Field>
            </div>
          </Collapsible.Panel>
        </Collapsible.Root>
      </MethodPanel>
    </div>
  );
}
