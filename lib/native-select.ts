import { cn } from "@/lib/utils";

/** Shared styles for native `<select>` controls used across public + admin forms. */
export const nativeSelectClassName = cn(
  "h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm text-foreground outline-none",
  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
  "dark:bg-input/30"
);
