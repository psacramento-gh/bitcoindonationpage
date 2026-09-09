"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

export function CopyButton({
  value,
  label = "Copy",
}: {
  value: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const fallbackId = useId();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  async function onCopy() {
    if (timer.current) clearTimeout(timer.current);
    setCopied(false);
    try {
      await navigator.clipboard.writeText(value);
      setFailed(false);
      setCopied(true);
      timer.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      setFailed(true);
    }
  }
  return (
    <div className="grid gap-2">
    <Button
      type="button"
      variant="outline"
      className="h-11 min-w-24"
      onClick={onCopy}
      aria-live="polite"
    >
      {copied ? "Copied" : label}
    </Button>
    {failed ? (
      <div className="grid gap-2">
        <p id={`${fallbackId}-help`} className="text-sm text-destructive" role="alert">
          Could not copy automatically. Select the text below and copy it manually.
        </p>
        <label htmlFor={fallbackId} className="sr-only">Text to copy manually</label>
        <textarea
          id={fallbackId}
          readOnly
          value={value}
          ref={(element) => { if (element) { element.focus(); element.select(); } }}
          onFocus={(event) => event.currentTarget.select()}
          aria-describedby={`${fallbackId}-help`}
          spellCheck={false}
          autoComplete="off"
          className="min-h-20 w-full rounded-lg border p-3 font-mono text-sm"
        />
      </div>
    ) : null}
    </div>
  );
}
