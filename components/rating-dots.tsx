import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function RatingDots({
  value,
  label,
}: {
  value: 1 | 2 | 3 | 4;
  label: string;
}) {
  const filled = "●".repeat(value);
  const empty = "○".repeat(4 - value);
  const text = `${label} ${value} of 4`;
  return (
    <Tooltip>
      <TooltipTrigger
        className="inline-flex cursor-default items-center gap-2 text-sm"
        aria-label={text}
      >
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono tracking-widest text-foreground" aria-hidden="true">
          {filled}
          {empty}
        </span>
      </TooltipTrigger>
      <TooltipContent>{text}</TooltipContent>
    </Tooltip>
  );
}
