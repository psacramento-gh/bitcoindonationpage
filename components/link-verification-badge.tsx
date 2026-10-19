"use client";

import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  githubVerificationBadgeLabel,
  githubVerificationHowText,
} from "@/lib/link-verification/labels";
import type { LinkVerificationView } from "@/lib/link-verification/types";

export function LinkVerificationBadge({
  verification,
}: {
  verification: LinkVerificationView;
}) {
  if (verification.status !== "verified" || verification.provider !== "github") {
    return null;
  }

  const label = githubVerificationBadgeLabel(verification);
  const how = githubVerificationHowText(verification);

  return (
    <Tooltip>
      <TooltipTrigger
        className="inline-flex max-w-full cursor-default"
        aria-label={`${label}. How was this verified?`}
      >
        <Badge
          variant="secondary"
          className="h-auto max-w-full whitespace-normal px-2 py-0.5 text-[11px] font-medium leading-snug"
        >
          {label}
        </Badge>
      </TooltipTrigger>
      <TooltipContent side="bottom" align="start" className="max-w-sm text-left">
        <span className="grid gap-1">
          <span className="font-medium">How was this verified?</span>
          <span>{how}</span>
        </span>
      </TooltipContent>
    </Tooltip>
  );
}
