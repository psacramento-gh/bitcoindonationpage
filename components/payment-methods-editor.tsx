"use client";

import { Bolt12Editor } from "@/components/bolt12-editor";
import { Field, TextField } from "@/components/form-fields";
import { MethodMeta } from "@/components/method-meta";
import { Switch } from "@/components/ui/switch";
import { PAYMENT_METHODS } from "@/lib/payment-methods";
import type { PageDraft } from "@/lib/types";
import type { FieldErrors } from "@/lib/validation";

export function PaymentMethodsEditor({
  draft,
  update,
  errors,
  idPrefix,
  intro,
}: {
  draft: PageDraft;
  update: <K extends keyof PageDraft>(key: K, value: PageDraft[K]) => void;
  errors: FieldErrors;
  idPrefix: string;
  intro?: string;
}) {
  return (
    <div className="grid gap-6">
      {intro ? <p className="text-sm text-muted-foreground">{intro}</p> : null}
      {errors.paymentMethods ? (
        <p className="text-sm text-destructive" role="alert">
          {errors.paymentMethods}
        </p>
      ) : null}
      <ToggledMethod
        enabled={draft.lightningEnabled}
        onEnabled={(enabled) => update("lightningEnabled", enabled)}
        toggleId={`${idPrefix}-lightning`}
        enableLabel="Lightning Address"
        methodId="lightning"
      >
        <TextField
          id={`${idPrefix}-lightning-address`}
          label={PAYMENT_METHODS.lightning.inputLabel}
          value={draft.lightningAddress}
          onChange={(value) => update("lightningAddress", value)}
          error={errors.lightningAddress}
          placeholder={PAYMENT_METHODS.lightning.placeholder}
          hint="Enter the Lightning Address shown by your wallet, such as you@example.com. Format is checked; reachability is not."
        />
      </ToggledMethod>
      <Bolt12Editor
        enabled={draft.bolt12Enabled}
        onEnabled={(enabled) => update("bolt12Enabled", enabled)}
        bip353Address={draft.bolt12Bip353Address}
        onBip353Address={(value) => update("bolt12Bip353Address", value)}
        offer={draft.bolt12Offer}
        onOffer={(value) => update("bolt12Offer", value)}
        bip353Error={errors.bolt12Bip353Address}
        offerError={errors.bolt12Offer}
        enableLabel="BOLT 12"
        toggleId={`${idPrefix}-bolt12`}
      />
      <ToggledTextareaMethod
        enabled={draft.silentEnabled}
        onEnabled={(enabled) => update("silentEnabled", enabled)}
        methodId="silent"
        toggleId={`${idPrefix}-silent`}
        value={draft.silentPaymentAddress}
        onValue={(value) => update("silentPaymentAddress", value)}
        error={errors.silentPaymentAddress}
        enableLabel="Silent Payments"
      />
      <ToggledTextareaMethod
        enabled={draft.bip47Enabled}
        onEnabled={(enabled) => update("bip47Enabled", enabled)}
        methodId="bip47"
        toggleId={`${idPrefix}-bip47`}
        value={draft.bip47PaymentCode}
        onValue={(value) => update("bip47PaymentCode", value)}
        error={errors.bip47PaymentCode}
        enableLabel="BIP47 Payment Code"
      />
    </div>
  );
}

function ToggledMethod({
  enabled,
  onEnabled,
  toggleId,
  enableLabel,
  methodId,
  children,
}: {
  enabled: boolean;
  onEnabled: (enabled: boolean) => void;
  toggleId: string;
  enableLabel: string;
  methodId: "lightning";
  children: React.ReactNode;
}) {
  const method = PAYMENT_METHODS[methodId];
  return (
    <div className="grid gap-4 rounded-xl p-4 ring-1 ring-foreground/10">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={toggleId} className="text-sm font-medium">
          {enableLabel}
        </label>
        <Switch id={toggleId} checked={enabled} onCheckedChange={onEnabled} />
      </div>
      {enabled ? (
        <div className="grid gap-4">
          <MethodMeta method={method} />
          {children}
        </div>
      ) : null}
    </div>
  );
}

function ToggledTextareaMethod({
  enabled,
  onEnabled,
  methodId,
  toggleId,
  value,
  onValue,
  error,
  enableLabel,
}: {
  enabled: boolean;
  onEnabled: (enabled: boolean) => void;
  methodId: "silent" | "bip47";
  toggleId: string;
  value: string;
  onValue: (value: string) => void;
  error?: string;
  enableLabel: string;
}) {
  const method = PAYMENT_METHODS[methodId];
  const fieldId = `${toggleId}-value`;
  return (
    <div className="grid gap-4 rounded-xl p-4 ring-1 ring-foreground/10">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={toggleId} className="text-sm font-medium">
          {enableLabel}
        </label>
        <Switch id={toggleId} checked={enabled} onCheckedChange={onEnabled} />
      </div>
      {enabled ? (
        <div className="grid gap-4">
          <MethodMeta method={method} />
          <Field id={fieldId} label={method.inputLabel} hint={method.expectedFormat} error={error}>
            <textarea
              id={fieldId}
              value={value}
              onChange={(event) => onValue(event.target.value)}
              placeholder={method.placeholder}
              aria-invalid={Boolean(error)}
              className="min-h-24 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 font-mono text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </Field>
        </div>
      ) : null}
    </div>
  );
}
