"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

function characterCounter(valueLength: number, maxLength: number) {
  return `${valueLength}/${maxLength}`;
}

export function Field({
  id,
  label,
  hint,
  error,
  required,
  maxLength,
  valueLength,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  maxLength?: number;
  valueLength?: number;
  children: React.ReactNode;
}) {
  const counter =
    maxLength !== undefined && valueLength !== undefined
      ? characterCounter(valueLength, maxLength)
      : undefined;
  const hintText = hint && counter ? `${hint} (${counter})` : counter ?? hint;

  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={id}>
        {label}
        {required ? (
          <span className="font-normal text-muted-foreground"> (required)</span>
        ) : null}
      </Label>
      {children}
      {hintText && !error ? (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hintText}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function TextField({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
  hint,
  placeholder,
  maxLength,
  autoComplete,
  required,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  hint?: string;
  placeholder?: string;
  maxLength?: number;
  autoComplete?: string;
  required?: boolean;
}) {
  return (
    <Field
      id={id}
      label={label}
      hint={hint}
      error={error}
      required={required}
      maxLength={maxLength}
      valueLength={value.length}
    >
      <Input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        maxLength={maxLength}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error
            ? `${id}-error`
            : hint || maxLength !== undefined
              ? `${id}-hint`
              : undefined
        }
        className={cn("h-11")}
      />
    </Field>
  );
}

export function AreaField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  placeholder,
  maxLength,
  rows = 5,
  required,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  placeholder?: string;
  maxLength?: number;
  rows?: number;
  required?: boolean;
}) {
  return (
    <Field
      id={id}
      label={label}
      hint={hint}
      error={error}
      required={required}
      maxLength={maxLength}
      valueLength={value.length}
    >
      <Textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error
            ? `${id}-error`
            : hint || maxLength !== undefined
              ? `${id}-hint`
              : undefined
        }
        className="min-h-28"
      />
    </Field>
  );
}

export function TextareaField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  placeholder,
  rows = 6,
  className,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  placeholder?: string;
  rows?: number;
  className?: string;
}) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <Textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={cn("min-h-24 font-mono text-sm", className)}
      />
    </Field>
  );
}
