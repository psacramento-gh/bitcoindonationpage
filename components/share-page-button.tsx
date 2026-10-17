"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link2Icon, Share2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { canSharePageUrl, sharePageLink } from "@/lib/share-page";

function useWebShareAvailable(url: string): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => canSharePageUrl(url),
    () => false
  );
}

export function SharePageButton({
  url,
  title,
}: {
  url: string;
  title?: string;
}) {
  const [copied, setCopied] = useState(false);
  const webShare = useWebShareAvailable(url);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const idleLabel = webShare ? "Share" : "Copy link";
  const ariaLabel = webShare
    ? "Share link to this donation page"
    : "Copy link to this donation page";

  async function onShare() {
    const result = await sharePageLink({ url, title });
    if (result !== "copied") return;
    setCopied(true);
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
      onClick={onShare}
      aria-label={ariaLabel}
      aria-live="polite"
    >
      {copied ? (
        "Copied"
      ) : (
        <>
          {webShare ? (
            <Share2Icon className="size-3.5" aria-hidden="true" />
          ) : (
            <Link2Icon className="size-3.5" aria-hidden="true" />
          )}
          <span className="sr-only sm:not-sr-only">{idleLabel}</span>
        </>
      )}
    </Button>
  );
}
