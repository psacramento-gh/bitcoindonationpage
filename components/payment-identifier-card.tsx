import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/copy-button";
import { MethodMeta } from "@/components/method-meta";
import { PaymentQr } from "@/components/payment-qr";
import { LightningWalletButton } from "@/components/lightning-wallet-button";
import type { PaymentMethodCopy } from "@/lib/payment-methods";

export function PaymentIdentifierCard({
  method,
  value,
  heading,
}: {
  method: PaymentMethodCopy;
  value: string;
  heading?: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{heading ?? method.name}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-5">
        <MethodMeta method={method} />
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
          <div className="grid gap-3 min-w-0">
            <p className="break-all font-mono text-sm leading-6 select-text">{value}</p>
            <div className="flex flex-wrap items-start gap-2">
              {method.id === "lightning" ? (
                <LightningWalletButton lightningAddress={value} />
              ) : null}
              <CopyButton value={value} />
            </div>
          </div>
          <PaymentQr value={value} label={method.name} />
        </div>
      </CardContent>
    </Card>
  );
}
