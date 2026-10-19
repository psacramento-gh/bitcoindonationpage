"use client";

import { useEffect, useState } from "react";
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

type DomainInstructions = {
  kind: "domain";
  hostname: string;
  dnsName: string;
  wellKnownUrl: string;
  proofToken: string;
  steps: string[];
};

function instructionsFor(
  hostname: string,
  proofToken: string
): DomainInstructions {
  return {
    kind: "domain",
    hostname,
    dnsName: dnsNameForDomainProof(hostname),
    wellKnownUrl: wellKnownProofUrl(hostname),
    proofToken,
    steps: [],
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
  const [open, setOpen] = useState(
    () => verification?.status === "verified" || Boolean(verification)
  );
  const [busy, setBusy] = useState<"prepare" | "check" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [instructions, setInstructions] = useState<DomainInstructions | null>(
    () => {
      if (!parsed || !verification?.proofToken) return null;
      return instructionsFor(parsed.hostname, verification.proofToken);
    }
  );

  const hostname = parsed?.hostname ?? "";
  const verificationMatchesUrl =
    Boolean(canonicalUrl) && verification?.linkUrl === canonicalUrl;

  // Keep panel copy aligned when the row's URL changes without unmounting.
  useEffect(() => {
    setError(null);
    if (!hostname || !verificationMatchesUrl || !verification?.proofToken) {
      setInstructions(null);
      return;
    }
    setInstructions(instructionsFor(hostname, verification.proofToken));
    if (verification.status === "verified") setOpen(true);
  }, [
    hostname,
    verificationMatchesUrl,
    verification?.proofToken,
    verification?.status,
  ]);

  const verified = verificationMatchesUrl && verification?.status === "verified";
  const proofToken =
    (instructions && instructions.hostname === hostname
      ? instructions.proofToken
      : "") ||
    (verificationMatchesUrl ? (verification?.proofToken ?? "") : "");
  const dnsName = hostname ? dnsNameForDomainProof(hostname) : "";
  const wellKnownUrl = hostname ? wellKnownProofUrl(hostname) : "";

  async function prepare() {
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
        instructions?: DomainInstructions;
      };
      if (!response.ok || !data.verification || !data.instructions) {
        setError(data.error ?? "Could not prepare verification.");
        return;
      }
      onVerificationChange({
        ...data.verification,
        verifiedAt: data.verification.verifiedAt
          ? new Date(data.verification.verifiedAt)
          : null,
        lastCheckedAt: data.verification.lastCheckedAt
          ? new Date(data.verification.lastCheckedAt)
          : null,
      });
      setInstructions(data.instructions);
      setOpen(true);
    } catch {
      setError("Could not prepare verification.");
    } finally {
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
        onVerificationChange({
          ...data.verification,
          verifiedAt: data.verification.verifiedAt
            ? new Date(data.verification.verifiedAt)
            : null,
          lastCheckedAt: data.verification.lastCheckedAt
            ? new Date(data.verification.lastCheckedAt)
            : null,
        });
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

  if (!savedUrlMatches) {
    return (
      <p className="text-xs text-muted-foreground">
        Save this website link on your page to verify domain control.
        Verification is optional and does not replace your Edit Key.
      </p>
    );
  }

  return (
    <div className="grid gap-2 rounded-lg bg-muted/40 px-3 py-3">
      <div className="flex flex-wrap items-center gap-2">
        {verified && verification ? (
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
            <CircleCheckIcon className="size-3.5 shrink-0" aria-hidden />
            {domainVerificationBadgeLabel(verification)}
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
                if (!verification) void prepare();
              }}
            >
              {busy === "prepare" ? "Preparing…" : "Verify domain"}
            </Button>
          ) : null}
          {open ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || busy !== null}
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
                : busy === "prepare"
                  ? "Preparing…"
                  : "Check now"}
            </Button>
          ) : null}
        </div>
      </div>

      {open ? (
        <div className="grid gap-3 text-xs text-muted-foreground">
          {verified && verification ? (
            <p>{domainVerificationHowText(verification)}</p>
          ) : (
            <>
              <p>
                Publish this page-specific proof token with either method, then
                click Check now. DNS changes can take a while to propagate.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <code className="max-w-full break-all rounded-md bg-background px-2 py-1 font-mono text-[11px] text-foreground">
                  {proofToken || "Preparing token…"}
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
