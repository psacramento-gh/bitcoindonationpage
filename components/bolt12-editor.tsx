"use client";

import { useEffect, useRef, useState } from "react";
import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronDownIcon } from "lucide-react";
import { TextareaField, TextField } from "@/components/form-fields";
import { MethodMeta } from "@/components/method-meta";
import { MethodPanel } from "@/components/method-panel";
import { Switch } from "@/components/ui/switch";
import { parseBip353Address, stripBip353Prefix } from "@/lib/bip353";
import { PAYMENT_METHODS } from "@/lib/payment-methods";
import { validateBolt12Offer } from "@/lib/validation";

const RESOLVE_DEBOUNCE_MS = 450;

function initialResolvedAddress(bip353Address: string, offer: string): string | null {
  const parsed = parseBip353Address(bip353Address);
  if (parsed.ok && Boolean(offer.trim()) && validateBolt12Offer(offer).ok) {
    return parsed.parts.normalized;
  }
  return null;
}

type Bolt12EditorProps = {
  enabled: boolean;
  onEnabled: (enabled: boolean) => void;
  bip353Address: string;
  onBip353Address: (value: string) => void;
  offer: string;
  onOffer: (value: string) => void;
  bip353Error?: string;
  offerError?: string;
  enableLabel: string;
  toggleId: string;
  onResolvingChange?: (resolving: boolean) => void;
};

export function Bolt12Editor({
  enabled,
  onEnabled,
  bip353Address,
  onBip353Address,
  offer,
  onOffer,
  bip353Error,
  offerError,
  enableLabel,
  toggleId,
  onResolvingChange,
}: Bolt12EditorProps) {
  const method = PAYMENT_METHODS.bolt12;
  const offerFieldId = `${toggleId}-offer`;
  const [pasteOpen, setPasteOpen] = useState(
    () => Boolean(offer.trim()) && !stripBip353Prefix(bip353Address)
  );
  const [resolving, setResolving] = useState(false);
  const [resolveSuccess, setResolveSuccess] = useState(
    () => initialResolvedAddress(bip353Address, offer) !== null
  );
  const [resolveError, setResolveError] = useState<string | null>(null);
  const [formatError, setFormatError] = useState<string | null>(null);
  const resolveSeq = useRef(0);
  const debounceTimer = useRef<number | null>(null);
  const lastResolvedAddress = useRef<string | null>(
    initialResolvedAddress(bip353Address, offer)
  );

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

  function scheduleResolve(addressValue: string) {
    clearDebounce();
    const parsed = parseBip353Address(addressValue);
    if (!parsed.ok) {
      resolveSeq.current += 1;
      setResolving(false);
      setResolveSuccess(false);
      setResolveError(null);
      setFormatError(stripBip353Prefix(addressValue) ? parsed.error : null);
      if (lastResolvedAddress.current !== null) {
        lastResolvedAddress.current = null;
        onOffer("");
      }
      return;
    }

    setFormatError(null);
    const normalized = parsed.parts.normalized;
    if (lastResolvedAddress.current === normalized) {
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
        const response = await fetch("/api/bip353/resolve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ address: normalized }),
        });
        const data = (await response.json()) as {
          address?: string;
          offer?: string;
          error?: string;
        };
        if (seq !== resolveSeq.current) return;
        if (!response.ok || !data.offer || !data.address) {
          lastResolvedAddress.current = null;
          onOffer("");
          setResolveSuccess(false);
          setResolveError(
            data.error ||
              "No valid BOLT12 offer could be resolved for this address."
          );
          return;
        }
        lastResolvedAddress.current = data.address;
        onOffer(data.offer);
        setResolveSuccess(true);
        setResolveError(null);
      } catch {
        if (seq !== resolveSeq.current) return;
        lastResolvedAddress.current = null;
        onOffer("");
        setResolveSuccess(false);
        setResolveError(
          "Could not resolve this address. Check the spelling and try again."
        );
      } finally {
        if (seq === resolveSeq.current) setResolving(false);
      }
    }, RESOLVE_DEBOUNCE_MS);
  }

  function openPasteOffer(open: boolean) {
    setPasteOpen(open);
    clearDebounce();
    if (open) {
      resolveSeq.current += 1;
      setResolving(false);
      setResolveSuccess(false);
      setResolveError(null);
      lastResolvedAddress.current = null;
      onBip353Address("");
    } else {
      onOffer("");
      setResolveSuccess(false);
    }
  }

  function handleAddressChange(value: string) {
    if (pasteOpen) setPasteOpen(false);
    lastResolvedAddress.current = null;
    setResolveSuccess(false);
    setResolveError(null);
    setFormatError(null);
    // Drop the previous offer immediately so continue/save cannot pair a new
    // address with a stale resolved offer while DNS is in flight.
    onOffer("");
    onBip353Address(value);
    scheduleResolve(value);
  }

  function handleOfferChange(value: string) {
    clearDebounce();
    lastResolvedAddress.current = null;
    setResolveSuccess(false);
    setResolveError(null);
    onOffer(value);
  }

  function handleEnabled(next: boolean) {
    clearDebounce();
    resolveSeq.current += 1;
    setResolving(false);
    setResolveSuccess(false);
    setResolveError(null);
    setFormatError(null);
    onEnabled(next);
  }

  const addressError = bip353Error || formatError || resolveError || undefined;
  const showSuccess =
    enabled &&
    !pasteOpen &&
    resolveSuccess &&
    !addressError &&
    Boolean(offer.trim()) &&
    validateBolt12Offer(offer).ok;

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
              id={`${toggleId}-bip353`}
              label="Human-readable address"
              value={bip353Address}
              onChange={handleAddressChange}
              error={addressError}
              placeholder="₿you@example.com"
              hint={
                addressError
                  ? undefined
                  : "Recommended. We’ll resolve this address and find the BOLT12 offer behind it."
              }
              autoComplete="off"
            />
            {resolving && !addressError ? (
              <p className="text-sm text-muted-foreground" aria-live="polite">
                Resolving BIP 353 address…
              </p>
            ) : null}
            {showSuccess ? (
              <p className="text-sm text-foreground" aria-live="polite">
                ✓ BOLT12 offer found
              </p>
            ) : null}
          </div>
          <Collapsible.Root open={pasteOpen} onOpenChange={openPasteOffer}>
            <Collapsible.Trigger className="flex w-full items-center justify-between gap-3 rounded-lg text-left text-sm font-medium text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
              Paste BOLT12 offer instead
              <ChevronDownIcon
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-[380ms] ease-[cubic-bezier(0.45,0,0.2,1)] motion-reduce:transition-none in-data-[panel-open]:rotate-180"
              />
            </Collapsible.Trigger>
            <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-[380ms] ease-[cubic-bezier(0.45,0,0.2,1)] motion-reduce:transition-none data-ending-style:h-0 data-starting-style:h-0 [&[hidden]:not([hidden='until-found'])]:hidden">
              <div className="pt-4">
                <TextareaField
                  id={offerFieldId}
                  label={method.inputLabel}
                  hint={method.expectedFormat}
                  error={offerError}
                  value={offer}
                  onChange={handleOfferChange}
                  placeholder={method.placeholder}
                />
              </div>
            </Collapsible.Panel>
          </Collapsible.Root>
      </MethodPanel>
    </div>
  );
}
