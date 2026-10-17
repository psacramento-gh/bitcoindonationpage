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
      variant="outline"
      className="h-11 min-w-24 gap-2 px-3"
      onClick={onShare}
      aria-label={ariaLabel}
      aria-live="polite"
    >
      {copied ? (
        "Link copied"
      ) : (
        <>
          {webShare ? (
            <Share2Icon aria-hidden="true" />
          ) : (
            <Link2Icon aria-hidden="true" />
          )}
          {idleLabel}
        </>
      )}
    </Button>
  );
}
