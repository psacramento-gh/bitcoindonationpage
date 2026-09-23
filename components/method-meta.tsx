import { Badge } from "@/components/ui/badge";
import { RatingDots } from "@/components/rating-dots";
import type { PaymentMethodCopy } from "@/lib/payment-methods";

export function PaymentMethodBadges({ method }: { method: PaymentMethodCopy }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="secondary">{method.network}</Badge>
      {method.recommended ? <Badge>Recommended</Badge> : null}
    </div>
  );
}

export function PaymentMethodFacts({ method }: { method: PaymentMethodCopy }) {
  return (
    <div className="grid gap-3">
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <RatingDots value={method.privacy} label="Privacy" />
        </div>
        <div>
          <RatingDots value={method.compatibility} label="Compatibility" />
        </div>
        <div className="flex items-center gap-2 whitespace-nowrap">
          <dt className="text-muted-foreground">Fees</dt>
          <dd>{method.fees}</dd>
        </div>
        <div className="flex items-center gap-2 whitespace-nowrap">
          <dt className="text-muted-foreground">Speed</dt>
          <dd>{method.speed}</dd>
        </div>
      </dl>
      <div className="grid gap-2 text-sm">
        <p>
          <span className="font-medium">Strengths: </span>
          <span className="text-muted-foreground">{method.strengths}</span>
        </p>
        <p>
          <span className="font-medium">Limitations: </span>
          <span className="text-muted-foreground">{method.limitations}</span>
        </p>
      </div>
      <p className="text-sm">
        <span className="text-muted-foreground">Recommended wallets: </span>
        <span>📱 {method.wallets.mobile}</span>
        <span className="mx-2 text-muted-foreground">·</span>
        <span>🖥️ {method.wallets.desktop}</span>
      </p>
    </div>
  );
}

export function MethodMeta({ method }: { method: PaymentMethodCopy }) {
  return (
    <div className="grid gap-3">
      <PaymentMethodBadges method={method} />
      <PaymentMethodFacts method={method} />
    </div>
  );
}
