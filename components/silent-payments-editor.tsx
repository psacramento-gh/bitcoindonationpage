"use client";

import { TextareaField } from "@/components/form-fields";
import { MethodMeta } from "@/components/method-meta";
import { MethodPanel } from "@/components/method-panel";
import { Switch } from "@/components/ui/switch";
import { PAYMENT_METHODS } from "@/lib/payment-methods";
import { validateSilentPaymentAddress } from "@/lib/validation";

type SilentPaymentsEditorProps = {
  enabled: boolean;
  onEnabled: (enabled: boolean) => void;
  value: string;
  onValue: (value: string) => void;
  error?: string;
  enableLabel: string;
  toggleId: string;
};

export function SilentPaymentsEditor({
  enabled,
  onEnabled,
  value,
  onValue,
  error,
  enableLabel,
  toggleId,
}: SilentPaymentsEditorProps) {
  const method = PAYMENT_METHODS.silent;
  const fieldId = `${toggleId}-value`;

  // Same live format pattern as SlugField / BIP353: show as soon as there is
  // non-empty input, without waiting for Continue or Save.
  const trimmed = value.trim();
  const validation = trimmed ? validateSilentPaymentAddress(value) : null;
  const formatError = validation && !validation.ok ? validation.error : null;
  const inlineError = error ?? formatError ?? undefined;
  const showSuccess = enabled && validation?.ok === true && !inlineError;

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
        <div className="grid gap-2">
          <TextareaField
            id={fieldId}
            label={method.inputLabel}
            hint={
              inlineError
                ? undefined
                : `${method.expectedFormat}. Format is checked as you type.`
            }
            error={inlineError}
            value={value}
            onChange={onValue}
            placeholder={method.placeholder}
          />
          {showSuccess ? (
            <p className="text-sm text-foreground" aria-live="polite">
              ✓ Silent Payment address looks valid
            </p>
          ) : null}
        </div>
      </MethodPanel>
    </div>
  );
}
