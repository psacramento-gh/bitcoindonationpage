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

  const describedBy = [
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
      <div
        role="group"
        aria-labelledby={`${id}-label`}
        className="grid gap-2 sm:grid-cols-[minmax(0,auto)_minmax(0,1fr)] sm:gap-0"
      >
        <span id={`${id}-label`} className="sr-only">
          {label}
        </span>
        <div
          aria-hidden="true"
          className={cn(
            "flex min-h-11 items-center rounded-lg border border-input bg-muted/50 px-3 font-mono text-sm text-muted-foreground",
            "truncate sm:rounded-r-none sm:border-r-0"
          )}
          title={`${hostPrefix}`}
        >
          <span className="truncate">{hostPrefix}</span>
        </div>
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
          className="h-11 min-w-0 font-mono sm:rounded-l-none sm:border-l-0"
        />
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
