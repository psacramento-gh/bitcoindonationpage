"use client";

import { CircleCheckIcon } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  verificationBadgeLabel,
  verificationHowText,
} from "@/lib/link-verification/labels";
import type { LinkVerificationView } from "@/lib/link-verification/types";

/**
 * Compact verified seal shown beside an external link.
 * Uses a checkmark so the state is obvious at a glance; tooltip explains how.
 */
export function LinkVerificationBadge({
  verification,
}: {
  verification: LinkVerificationView;
}) {
  if (
    verification.status !== "verified" ||
    (verification.provider !== "github" && verification.provider !== "domain")
  ) {
    return null;
  }

  const label = verificationBadgeLabel(verification);
  const how = verificationHowText(verification);
  if (!label) return null;

  return (
    <Tooltip>
      <TooltipTrigger
        type="button"
        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-foreground/25 bg-foreground/5 px-1.5 py-0.5 text-[11px] font-medium text-foreground outline-none transition-colors hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`${label}. How was this verified?`}
      >
        <CircleCheckIcon className="size-3.5 shrink-0" aria-hidden />
        <span>Verified</span>
      </TooltipTrigger>
      <TooltipContent side="bottom" align="start" className="max-w-sm text-left">
        <span className="grid gap-1">
          <span className="font-medium">{label}</span>
          <span>{how}</span>
        </span>
      </TooltipContent>
    </Tooltip>
  );
}
