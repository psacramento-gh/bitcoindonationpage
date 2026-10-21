import { Link2Icon, ZapIcon } from "lucide-react";
import { ExternalLinkSiteIcon } from "@/components/external-link-site-icon";
import { Badge } from "@/components/ui/badge";
import { RatingDots } from "@/components/rating-dots";
import {
  recommendedVideoHref,
  type NetworkKind,
  type PaymentMethodCopy,
} from "@/lib/payment-methods";

const NETWORK_ICONS = {
  Lightning: ZapIcon,
  "On-chain": Link2Icon,
} as const satisfies Record<NetworkKind, typeof ZapIcon>;

export function PaymentMethodBadges({ method }: { method: PaymentMethodCopy }) {
  const NetworkIcon = NETWORK_ICONS[method.network];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="secondary">
        <NetworkIcon aria-hidden="true" data-icon="inline-start" />
        {method.network}
      </Badge>
      {method.recommended ? <Badge>Recommended</Badge> : null}
    </div>
  );
}

export function PaymentMethodFacts({ method }: { method: PaymentMethodCopy }) {
  const video = method.recommendedVideo;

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
      <a
        href={recommendedVideoHref(video)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-w-0 items-center gap-2 text-sm transition-colors hover:text-foreground"
      >
        <ExternalLinkSiteIcon site="youtube" className="size-4 shrink-0" />
        <span className="min-w-0 flex-1 truncate hover:underline">{video.title}</span>
        <span className="shrink-0 text-muted-foreground tabular-nums">{video.duration}</span>
      </a>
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
