"use client";

import { useEffect, useRef, useState } from "react";
import { CircleCheckIcon } from "lucide-react";
import { toast } from "sonner";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import {
  canonicalDomainLinkUrl,
  dnsNameForDomainProof,
  parseDomainLinkUrl,
  wellKnownProofUrl,
} from "@/lib/link-verification/domain";
import {
  domainVerificationBadgeLabel,
  domainVerificationHowText,
} from "@/lib/link-verification/labels";
import type { LinkVerificationManageView } from "@/lib/link-verification/types";

function reviveVerification(
  verification: LinkVerificationManageView
): LinkVerificationManageView {
  return {
    ...verification,
    verifiedAt: verification.verifiedAt
      ? new Date(verification.verifiedAt)
      : null,
    lastCheckedAt: verification.lastCheckedAt
      ? new Date(verification.lastCheckedAt)
      : null,
  };
}

export function DomainLinkVerifyPanel({
  url,
  savedUrlMatches,
  verification,
  onVerificationChange,
  disabled,
}: {
  url: string;
  /** True when the current draft URL matches a saved page link (required to verify). */
  savedUrlMatches: boolean;
  verification: LinkVerificationManageView | null;
  onVerificationChange: (next: LinkVerificationManageView | null) => void;
  disabled?: boolean;
}) {
  const parsed = parseDomainLinkUrl(url);
  const canonicalUrl = canonicalDomainLinkUrl(url);
  const hostname = parsed?.hostname ?? "";
  const verificationForUrl =
    canonicalUrl && verification?.linkUrl === canonicalUrl ? verification : null;
  const proofToken = verificationForUrl?.proofToken ?? "";
  const verified = verificationForUrl?.status === "verified";

  const [open, setOpen] = useState(
    () => Boolean(verificationForUrl)
  );
  const [busy, setBusy] = useState<"prepare" | "check" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const prepareInFlight = useRef(false);
  const lastPreparedUrl = useRef<string | null>(
    verificationForUrl?.proofToken ? canonicalUrl : null
  );

  // If the row URL changes, close the stale panel and clear local error.
  useEffect(() => {
    if (!canonicalUrl) {
      setOpen(false);
      setError(null);
      lastPreparedUrl.current = null;
      return;
    }
    if (
      lastPreparedUrl.current &&
      lastPreparedUrl.current !== canonicalUrl
    ) {
      setOpen(false);
      setError(null);
      lastPreparedUrl.current = null;
    }
  }, [canonicalUrl]);

  // Keep the panel open when a matching verification already exists (e.g. after save).
  useEffect(() => {
    if (verificationForUrl?.proofToken) {
      setOpen(true);
      lastPreparedUrl.current = verificationForUrl.linkUrl;
    }
  }, [verificationForUrl?.proofToken, verificationForUrl?.linkUrl]);

  async function prepare() {
    if (prepareInFlight.current || disabled) return;
    prepareInFlight.current = true;
    setBusy("prepare");
    setError(null);
    try {
      const response = await fetch("/api/manage/link-verifications/prepare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = (await response.json()) as {
        error?: string;
        verification?: LinkVerificationManageView;
      };
      if (!response.ok || !data.verification?.proofToken) {
        setError(data.error ?? "Could not prepare verification.");
        return;
      }
      const next = reviveVerification(data.verification);
      lastPreparedUrl.current = next.linkUrl;
      onVerificationChange(next);
      setOpen(true);
    } catch {
      setError("Could not prepare verification.");
    } finally {
      prepareInFlight.current = false;
      setBusy(null);
    }
  }

  async function checkNow() {
    setBusy("check");
    setError(null);
    try {
      const response = await fetch("/api/manage/link-verifications/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        verification?: LinkVerificationManageView | null;
      };
      if (data.verification) {
        onVerificationChange(reviveVerification(data.verification));
      }
      if (!response.ok || !data.ok) {
        setError(data.error ?? "Verification failed.");
        return;
      }
      toast.success("Domain verified.");
      setOpen(true);
    } catch {
      setError("Could not check verification.");
    } finally {
      setBusy(null);
    }
  }

  // When the panel is open for a saved URL but we still have no token, prepare
  // automatically (covers Verify click and post-save remounts).
  useEffect(() => {
    if (!savedUrlMatches || !open || !canonicalUrl) return;
    if (proofToken || busy === "prepare" || prepareInFlight.current) return;
    void prepare();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally only when open/url/token change
  }, [savedUrlMatches, open, canonicalUrl, proofToken]);

  if (!savedUrlMatches) {
    return (
      <p className="text-xs text-muted-foreground">
        Save this website link on your page to verify domain control.
        Verification is optional and does not replace your Edit Key.
      </p>
    );
  }

  const dnsName = hostname ? dnsNameForDomainProof(hostname) : "";
  const wellKnownUrl = hostname ? wellKnownProofUrl(hostname) : "";
  const preparingToken = open && !proofToken && (busy === "prepare" || prepareInFlight.current);

  return (
    <div className="grid gap-2 rounded-lg bg-muted/40 px-3 py-3">
      <div className="flex flex-wrap items-center gap-2">
        {verified && verificationForUrl ? (
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
            <CircleCheckIcon className="size-3.5 shrink-0" aria-hidden />
            {domainVerificationBadgeLabel(verificationForUrl)}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            Optional: prove you control {hostname || "this domain"}.
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {!open ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || busy !== null}
              onClick={() => {
                setOpen(true);
              }}
            >
              Verify domain
            </Button>
          ) : null}
          {open ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || busy !== null || preparingToken}
              onClick={() => {
                if (!proofToken) {
                  void prepare();
                  return;
                }
                void checkNow();
              }}
            >
              {busy === "check"
                ? "Checking…"
                : preparingToken || busy === "prepare"
                  ? "Preparing…"
                  : "Check now"}
            </Button>
          ) : null}
        </div>
      </div>

      {open ? (
        <div className="grid gap-3 text-xs text-muted-foreground">
          {verified && verificationForUrl ? (
            <p>{domainVerificationHowText(verificationForUrl)}</p>
          ) : (
            <>
              <p>
                Publish this page-specific proof token with either method, then
                click Check now. DNS changes can take a while to propagate.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <code className="max-w-full break-all rounded-md bg-background px-2 py-1 font-mono text-[11px] text-foreground">
                  {proofToken
                    ? proofToken
                    : preparingToken
                      ? "Preparing token…"
                      : "Token unavailable — click Check now to retry."}
                </code>
                {proofToken ? (
                  <CopyButton value={proofToken} label="Copy token" />
                ) : null}
              </div>
              <div className="grid gap-2">
                <p className="font-medium text-foreground">Option A — DNS TXT</p>
                <p>
                  Create a TXT record named{" "}
                  <code className="rounded bg-background px-1 font-mono text-[11px] text-foreground">
                    {dnsName || "…"}
                  </code>{" "}
                  with the token as the value.
                </p>
                {dnsName ? (
                  <CopyButton value={dnsName} label="Copy DNS name" />
                ) : null}
              </div>
              <div className="grid gap-2">
                <p className="font-medium text-foreground">
                  Option B — .well-known file
                </p>
                <p>
                  Host a plain-text file at this exact URL containing only the
                  token (or at least including it):
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <code className="max-w-full break-all rounded-md bg-background px-2 py-1 font-mono text-[11px] text-foreground">
                    {wellKnownUrl || "…"}
                  </code>
                  {wellKnownUrl ? (
                    <CopyButton value={wellKnownUrl} label="Copy file URL" />
                  ) : null}
                </div>
              </div>
            </>
          )}
          {!verified ? (
            <p>
              This proves control of the linked hostname only — not real-world
              identity or payment ownership.
            </p>
          ) : null}
        </div>
      ) : null}

      {error ? (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
