import type { ReactNode } from "react";
import { PaymentMethodDetailsAccordion } from "@/components/payment-method-details-accordion";
import { PaymentMethodBadges } from "@/components/method-meta";
import { PaymentOutput } from "@/components/payment-output";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PaymentMethodCopy } from "@/lib/payment-methods";

export function PaymentIdentifierCard({
  method,
  value,
  heading,
  actions,
  qrValue,
  technicalValue,
  technicalLabel,
}: {
  method: PaymentMethodCopy;
  value: string;
  heading?: string;
  actions?: ReactNode;
  qrValue?: string;
  technicalValue?: string;
  technicalLabel?: string;
}) {
  return (
    <Card>
      <CardHeader className="gap-3">
        <CardTitle className="text-lg">{heading ?? method.name}</CardTitle>
        <PaymentMethodBadges method={method} />
      </CardHeader>
      <CardContent className="grid gap-4">
        <PaymentOutput
          value={value}
          label={method.name}
          actions={actions}
          qrValue={qrValue}
          technicalValue={technicalValue}
          technicalLabel={technicalLabel}
        />
        <PaymentMethodDetailsAccordion method={method} />
      </CardContent>
    </Card>
  );
}
