import { Badge } from "@/components/ui/badge";
import { RatingDots } from "@/components/rating-dots";
import type { PaymentMethodCopy } from "@/lib/payment-methods";

export function MethodMeta({ method }: { method: PaymentMethodCopy }) {
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">{method.network}</Badge>
        {method.recommended ? <Badge>Recommended</Badge> : null}
      </div>
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <RatingDots value={method.privacy} label="Privacy" />
        </div>
        <div>
          <RatingDots value={method.compatibility} label="Compatibility" />
        </div>
        <div>
          <dt className="text-muted-foreground">Fees</dt>
          <dd>{method.fees}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Speed</dt>
          <dd>{method.speed}</dd>
        </div>
      </dl>
      <p className="text-sm text-muted-foreground">{method.shortNote}</p>
      <p className="text-sm">
        <span className="text-muted-foreground">Recommended wallets: </span>
        <a href={method.wallets.mobileGuide} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-primary">📱 {method.wallets.mobile}<span className="sr-only"> help (opens in a new tab)</span></a>
        <span className="mx-2 text-muted-foreground">·</span>
        <a href={method.wallets.desktopGuide} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-primary">🖥️ {method.wallets.desktop}<span className="sr-only"> help (opens in a new tab)</span></a>
      </p>
    </div>
  );
}

