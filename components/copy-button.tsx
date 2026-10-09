"use client";

import { useEffect, useRef, useState } from "react";
import type { VariantProps } from "class-variance-authority";
import { CheckIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { copyText } from "@/lib/clipboard";

export function CopyButton({
  value,
  label = "Copy",
  variant = "outline",
  resetMs = 1500,
  showCheck = false,
  onCopied,
}: {
  value: string;
  label?: string;
  variant?: VariantProps<typeof buttonVariants>["variant"];
  resetMs?: number;
  showCheck?: boolean;
  onCopied?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  async function onCopy() {
    const ok = await copyText(value);
    if (!ok) return;
    setCopied(true);
    onCopied?.();
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setCopied(false), resetMs);
  }

  return (
    <Button
      type="button"
      variant={variant}
      className="h-11 min-w-24 px-3"
      onClick={onCopy}
      aria-live="polite"
    >
      {copied ? (
        <>
          {showCheck ? <CheckIcon aria-hidden="true" /> : null}
          Copied
        </>
      ) : (
        label
      )}
    </Button>
  );
}
