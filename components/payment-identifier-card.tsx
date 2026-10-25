import type { ReactNode } from "react";
import { PaymentMethodDetailsAccordion } from "@/components/payment-method-details-accordion";
import { PaymentMethodBadges } from "@/components/method-meta";
import { PaymentOutput, type PaymentDualMode } from "@/components/payment-output";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PaymentMethodCopy } from "@/lib/payment-methods";

export function PaymentIdentifierCard({
  method,
  value,
  heading,
  actions,
  rawOffer,
  dualMode = "bolt12",
  compact = false,
  showPaymentMethodDetails = true,
}: {
  method: PaymentMethodCopy;
  value: string;
  heading?: string;
  actions?: ReactNode;
  /** Secondary representation (BOLT12 offer or BIP47 payment code). */
  rawOffer?: string;
  dualMode?: PaymentDualMode;
  compact?: boolean;
  /** When false, omit the About accordion (not CSS-hidden). */
  showPaymentMethodDetails?: boolean;
}) {
  return (
    <Card size={compact ? "sm" : "default"}>
      <CardHeader className="gap-3">
        <CardTitle className="text-lg">{heading ?? method.name}</CardTitle>
        <PaymentMethodBadges method={method} />
      </CardHeader>
      <CardContent className="grid gap-4">
        <PaymentOutput
          value={value}
          label={method.name}
          actions={actions}
          rawOffer={rawOffer}
          dualMode={dualMode}
          compact={compact}
        />
        {showPaymentMethodDetails ? (
          <PaymentMethodDetailsAccordion method={method} />
        ) : null}
      </CardContent>
    </Card>
  );
}
