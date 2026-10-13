"use client";

import { Bip47Editor } from "@/components/bip47-editor";
import { Bolt12Editor } from "@/components/bolt12-editor";
import { TextareaField, TextField } from "@/components/form-fields";
import { MethodMeta } from "@/components/method-meta";
import { MethodPanel } from "@/components/method-panel";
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
  onBolt12ResolvingChange,
  onBip47ResolvingChange,
}: {
  draft: PageDraft;
  update: <K extends keyof PageDraft>(key: K, value: PageDraft[K]) => void;
  errors: FieldErrors;
  idPrefix: string;
  intro?: string;
  onBolt12ResolvingChange?: (resolving: boolean) => void;
  onBip47ResolvingChange?: (resolving: boolean) => void;
}) {
  const paymentMethodsErrorId = `${idPrefix}-payment-methods-error`;
  const paymentMethodsLabelId = `${idPrefix}-payment-methods-label`;

  return (
    <div className="grid gap-6">
      {intro ? <p className="text-sm text-muted-foreground">{intro}</p> : null}
      <div
        role="group"
        aria-labelledby={paymentMethodsLabelId}
        aria-describedby={errors.paymentMethods ? paymentMethodsErrorId : undefined}
        className="grid gap-6"
      >
        <p id={paymentMethodsLabelId} className="sr-only">
          Payment methods
        </p>
        {errors.paymentMethods ? (
          <p
            id={paymentMethodsErrorId}
            className="text-sm text-destructive"
            role="alert"
          >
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
        onResolvingChange={onBolt12ResolvingChange}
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
      <Bip47Editor
        enabled={draft.bip47Enabled}
        onEnabled={(enabled) => update("bip47Enabled", enabled)}
        paynym={draft.bip47Paynym}
        onPaynym={(value) => update("bip47Paynym", value)}
        resolvedPaynym={draft.bip47ResolvedPaynym}
        onResolvedPaynym={(value) => update("bip47ResolvedPaynym", value)}
        paymentCode={draft.bip47PaymentCode}
        onPaymentCode={(value) => update("bip47PaymentCode", value)}
        paynymError={errors.bip47Paynym}
        paymentCodeError={errors.bip47PaymentCode}
        enableLabel="BIP47"
        toggleId={`${idPrefix}-bip47`}
        onResolvingChange={onBip47ResolvingChange}
      />
      </div>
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
    <div className="rounded-xl p-4 ring-1 ring-foreground/10">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={toggleId} className="text-sm font-medium">
          {enableLabel}
        </label>
        <Switch id={toggleId} checked={enabled} onCheckedChange={onEnabled} />
      </div>
      <MethodPanel open={enabled}>
        <MethodMeta method={method} />
        {children}
      </MethodPanel>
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
  methodId: "silent";
  toggleId: string;
  value: string;
  onValue: (value: string) => void;
  error?: string;
  enableLabel: string;
}) {
  const method = PAYMENT_METHODS[methodId];
  const fieldId = `${toggleId}-value`;
  return (
    <div className="rounded-xl p-4 ring-1 ring-foreground/10">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={toggleId} className="text-sm font-medium">
          {enableLabel}
        </label>
        <Switch id={toggleId} checked={enabled} onCheckedChange={onEnabled} />
      </div>
      <MethodPanel open={enabled}>
        <MethodMeta method={method} />
        <TextareaField
          id={fieldId}
          label={method.inputLabel}
          hint={method.expectedFormat}
          error={error}
          value={value}
          onChange={onValue}
          placeholder={method.placeholder}
        />
      </MethodPanel>
    </div>
  );
}
