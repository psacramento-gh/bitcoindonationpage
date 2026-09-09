import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/copy-button";
import { MethodMeta } from "@/components/method-meta";
import { PaymentQr } from "@/components/payment-qr";
import type { PaymentMethodCopy } from "@/lib/payment-methods";
import { paymentUri } from "@/lib/payment-uri";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { QrCodeIcon, WalletIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function PaymentIdentifierCard({
  method,
  value,
  heading,
  demo = false,
}: {
  method: PaymentMethodCopy;
  value: string;
  heading?: string;
  demo?: boolean;
}) {
  const uri = demo ? null : paymentUri(method.id, value);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{heading ?? method.name}</CardTitle>
        <div className="flex gap-2">
          <Badge variant="secondary">{method.network}</Badge>
          {method.recommended ? <Badge>Recommended</Badge> : null}
        </div>
      </CardHeader>
      <CardContent className="grid gap-5">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
          <div className="grid gap-3 min-w-0">
            <p className="break-all font-mono text-sm leading-6 select-text">{value}</p>
            {demo ? (
              <div className="grid gap-2" aria-describedby="example-payment-note">
                <button disabled className={cn(buttonVariants(), "h-11")}>Open in wallet</button>
                <button disabled className={cn(buttonVariants({ variant: "outline" }), "h-11")}>Copy address</button>
                <p id="example-payment-note" className="text-xs text-muted-foreground">Mockup only. Payments are disabled.</p>
              </div>
            ) : (
              <div className="grid gap-2">
                {uri ? <a href={uri} className={cn(buttonVariants(), "h-11 gap-2")}><WalletIcon aria-hidden="true" />Open in wallet</a> : null}
                <CopyButton value={value} label={method.id === "lightning" || method.id === "silent" ? "Copy address" : method.id === "bolt12" ? "Copy offer" : "Copy payment code"} />
                <p className="text-xs text-muted-foreground">
                  {uri ? "If your wallet doesn't open, copy the details into a compatible wallet." : "Copy or scan with a wallet that supports this payment method."}
                </p>
              </div>
            )}
          </div>
          {demo ? (
            <div className="grid w-full max-w-[220px] justify-items-center gap-2 rounded-lg border bg-muted/30 p-4" role="img" aria-label="QR code placeholder, not scannable">
              <QrCodeIcon className="size-32 text-muted-foreground/50" aria-hidden="true" />
              <span className="text-xs text-muted-foreground">QR code preview</span>
            </div>
          ) : <PaymentQr value={value} label={method.name} />}
        </div>
        <details className="border-t pt-4">
          <summary className="cursor-pointer rounded-sm text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring">About this payment method</summary>
          <div className="pt-4"><MethodMeta method={method} /></div>
        </details>
      </CardContent>
    </Card>
  );
}
