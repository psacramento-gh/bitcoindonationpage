"use client";

import { CheckIcon } from "lucide-react";
import {
  ACCENT_COLORS,
  DEFAULT_ACCENT_COLOR,
  accentSwatchColor,
  type AccentColorId,
} from "@/lib/accent-colors";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AccentColorPicker({
  id = "accent-color",
  value,
  onChange,
  error,
}: {
  id?: string;
  value: AccentColorId;
  onChange: (value: AccentColorId) => void;
  error?: string;
}) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const previewId = `${id}-preview`;
  const previewAccent =
    value === DEFAULT_ACCENT_COLOR ? undefined : value;

  return (
    <fieldset
      className="grid gap-3"
      aria-describedby={error ? errorId : hintId}
      aria-invalid={error ? true : undefined}
    >
      <legend className="text-sm font-medium">Accent color</legend>
      <p id={hintId} className="text-sm text-muted-foreground">
        Choose the color for buttons and links on your donation page.
      </p>
      <div
        className="flex flex-wrap gap-2"
        role="radiogroup"
        aria-label="Accent color"
      >
        {ACCENT_COLORS.map((color) => {
          const selected = value === color.id;
          const inputId = `${id}-${color.id}`;
          return (
            <label
              key={color.id}
              htmlFor={inputId}
              className={cn(
                "relative flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-2.5 py-2 text-sm transition-[border-color,box-shadow,background-color] duration-150 ease-out",
                "hover:bg-muted/50",
                "has-[:focus-visible]:border-ring has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
                selected &&
                  "border-foreground ring-1 ring-foreground/20 bg-muted/40"
              )}
            >
              <input
                id={inputId}
                type="radio"
                name={id}
                value={color.id}
                checked={selected}
                onChange={() => onChange(color.id)}
                className="sr-only"
              />
              <span
                aria-hidden
                className="relative size-5 shrink-0 rounded-full border border-black/10 dark:border-white/15"
                style={{ backgroundColor: accentSwatchColor(color.id) }}
              >
                {selected ? (
                  <CheckIcon
                    className="absolute inset-0 m-auto size-3 text-white drop-shadow-sm"
                    strokeWidth={3}
                    aria-hidden
                  />
                ) : null}
              </span>
              <span>{color.label}</span>
            </label>
          );
        })}
      </div>
      <div
        id={previewId}
        data-accent={previewAccent}
        className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-dashed border-border/80 px-3 py-2.5"
      >
        <p className="text-xs text-muted-foreground">Preview</p>
        <Button type="button" tabIndex={-1} className="pointer-events-none h-8">
          Copy address
        </Button>
        <span className="text-sm font-medium text-primary underline-offset-4">
          About this method
        </span>
      </div>
      {error ? (
        <p id={errorId} className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
