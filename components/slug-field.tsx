"use client";

import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SLUG_MAX } from "@/lib/constants";
import {
  publicPageUrlFromOrigin,
  resolveSlugPreviewOrigin,
  siteHostLabel,
} from "@/lib/site-url";
import { normalizeSlugInput, slugFormatError } from "@/lib/slugs";
import { cn } from "@/lib/utils";

type SlugFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  placeholder?: string;
  required?: boolean;
  baseUrl?: string;
  /** When set, availability is not checked for this slug (manage flow). */
  currentSlug?: string;
  onCheckingChange?: (checking: boolean) => void;
};

export function SlugField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  placeholder,
  required,
  baseUrl,
  currentSlug,
  onCheckingChange,
}: SlugFieldProps) {
  const previewOrigin = useMemo(
    () => resolveSlugPreviewOrigin(baseUrl),
    [baseUrl]
  );
  const hostPrefix = `${siteHostLabel(previewOrigin)}/`;
  const normalizedSlug = normalizeSlugInput(value);
  const formatError =
    normalizedSlug.length > 0
      ? slugFormatError(normalizedSlug, { currentSlug })
      : null;
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const shouldCheckAvailability =
    Boolean(normalizedSlug) &&
    !formatError &&
    !(currentSlug && normalizedSlug === currentSlug);
  const displayedAvailabilityError = shouldCheckAvailability ? availabilityError : null;
  const displayedChecking = shouldCheckAvailability && checking;

  useEffect(() => {
    onCheckingChange?.(displayedChecking);
  }, [displayedChecking, onCheckingChange]);

  useEffect(() => {
    if (!shouldCheckAvailability) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      setChecking(true);
      void fetch(`/api/slugs?slug=${encodeURIComponent(normalizedSlug)}`)
        .then(async (response) => {
          const data = (await response.json()) as {
            available?: boolean;
            error?: string;
          };
          if (cancelled) return;
          if (data.available === false) {
            setAvailabilityError(
              data.error || "That URL is already in use. Choose a different slug."
            );
          } else {
            setAvailabilityError(null);
          }
        })
        .catch(() => {
          if (!cancelled) setAvailabilityError(null);
        })
        .finally(() => {
          if (!cancelled) setChecking(false);
        });
    }, 400);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [normalizedSlug, shouldCheckAvailability]);

  const inlineError = error ?? displayedAvailabilityError ?? formatError;
  const previewSlug = normalizedSlug || placeholder || "your-slug";
  const previewUrl = publicPageUrlFromOrigin(previewOrigin, previewSlug);
  const hintId = `${id}-hint`;
  const previewId = `${id}-preview`;
  const errorId = `${id}-error`;

  const structureId = `${id}-structure`;
  const describedBy = [
    structureId,
    inlineError ? errorId : null,
    !inlineError ? previewId : null,
    hint ? hintId : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={id}>
        {label}
        {required ? (
          <span className="font-normal text-muted-foreground"> (required)</span>
        ) : null}
      </Label>
      <p id={structureId} className="text-sm text-muted-foreground">
        Your site address — type only the part after{" "}
        <span className="font-mono text-foreground/80">/</span>
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-label`}
        aria-describedby={structureId}
        className={cn(
          "flex min-h-11 flex-col overflow-hidden rounded-lg border border-input bg-background transition-colors",
          "focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
          "sm:flex-row sm:items-stretch",
          inlineError &&
            "border-destructive focus-within:border-destructive focus-within:ring-destructive/20"
        )}
      >
        <span id={`${id}-label`} className="sr-only">
          {label}
        </span>
        <div
          aria-hidden="true"
          className={cn(
            "flex shrink-0 items-center border-input bg-muted/70 px-3 py-2.5 font-mono text-sm text-muted-foreground",
            "select-none sm:max-w-[min(100%,14rem)] sm:border-r",
            "border-b sm:border-b-0"
          )}
          title={hostPrefix}
        >
          <span className="truncate">{hostPrefix}</span>
        </div>
        <div className="relative flex min-w-0 flex-1 cursor-text items-center bg-input/40 dark:bg-input/25">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 text-xs font-medium tracking-wide text-muted-foreground uppercase max-sm:top-2 sm:static sm:shrink-0 sm:px-3 sm:normal-case sm:tracking-normal sm:text-sm sm:font-normal sm:text-muted-foreground"
          >
            Slug
          </span>
          <Input
            id={id}
            value={value}
            onChange={(event) => onChange(event.target.value.toLowerCase())}
            placeholder={placeholder}
            maxLength={SLUG_MAX}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            aria-invalid={Boolean(inlineError)}
            aria-describedby={describedBy || undefined}
            className={cn(
              "h-11 min-w-0 flex-1 border-0 bg-transparent font-mono shadow-none",
              "rounded-none px-3 focus-visible:border-transparent focus-visible:ring-0",
              "placeholder:text-muted-foreground/80",
              "max-sm:pt-5 max-sm:pb-2 sm:pl-1"
            )}
          />
        </div>
      </div>
      {hint ? (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {inlineError ? (
        <p id={errorId} className="text-sm text-destructive" role="alert">
          {inlineError}
        </p>
      ) : (
        <p id={previewId} className="text-sm text-muted-foreground">
          Your page will be at{" "}
          <span className="break-all font-mono text-foreground">{previewUrl}</span>
          {displayedChecking ? (
            <span className="text-muted-foreground"> (checking…)</span>
          ) : null}
        </p>
      )}
    </div>
  );
}
