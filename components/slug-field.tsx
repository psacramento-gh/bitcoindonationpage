"use client";

import { useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SLUG_MAX } from "@/lib/constants";
import { publicPageUrlFromOrigin, resolveSlugPreviewOrigin } from "@/lib/site-url";
import {
  normalizeSlugInput,
  PUBLIC_CODE_PREVIEW_PLACEHOLDER,
  slugFormatError,
} from "@/lib/slugs";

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
  /** When set (manage flow), preview uses the real public code. */
  publicCode?: string;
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
  publicCode,
}: SlugFieldProps) {
  const previewOrigin = useMemo(
    () => resolveSlugPreviewOrigin(baseUrl),
    [baseUrl]
  );
  const normalizedSlug = normalizeSlugInput(value);
  const formatError =
    normalizedSlug.length > 0 ? slugFormatError(normalizedSlug) : null;

  const inlineError = error ?? formatError;
  const previewSlug = normalizedSlug || placeholder || "your-slug";
  const previewCode = publicCode?.trim() || PUBLIC_CODE_PREVIEW_PLACEHOLDER;
  const previewUrl = publicPageUrlFromOrigin(previewOrigin, previewCode, previewSlug);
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
        Choose the readable part of your page URL. This is not a unique username —
        the full address also includes a short public code.
      </p>
      <Input
        id={id}
        value={value}
        onChange={(event) =>
          onChange(normalizeSlugInput(event.target.value).slice(0, SLUG_MAX))
        }
        placeholder={placeholder}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        aria-invalid={Boolean(inlineError)}
        aria-describedby={describedBy || undefined}
        className="h-11 font-mono"
      />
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
        </p>
      )}
    </div>
  );
}
