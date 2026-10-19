"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { GITHUB_PROOF_GIST_FILENAME } from "@/lib/link-verification/tokens";
import {
  githubVerificationBadgeLabel,
  githubVerificationHowText,
} from "@/lib/link-verification/labels";
import type { LinkVerificationManageView } from "@/lib/link-verification/types";

type Instructions = {
  token: string;
  gistFilename: string;
  steps: string[];
};

export function GithubLinkVerifyPanel({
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
  const [open, setOpen] = useState(
    () => verification?.status === "verified" || Boolean(verification?.proofToken)
  );
  const [busy, setBusy] = useState<"prepare" | "check" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [instructions, setInstructions] = useState<Instructions | null>(
    verification
      ? {
          token: verification.proofToken,
          gistFilename: GITHUB_PROOF_GIST_FILENAME,
          steps: [],
        }
      : null
  );

  const verified = verification?.status === "verified";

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
        instructions?: Instructions;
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
      toast.success("GitHub profile verified.");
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
        Save this GitHub profile link on your page to verify it. Verification is
        optional and does not replace your Edit Key.
      </p>
    );
  }

  return (
    <div className="grid gap-2 rounded-lg bg-muted/40 px-3 py-3">
      <div className="flex flex-wrap items-center gap-2">
        {verified && verification ? (
          <p className="text-xs font-medium text-foreground">
            {githubVerificationBadgeLabel(verification)}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            Optional: prove you control this GitHub account.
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
                if (verification?.proofToken) {
                  setOpen(true);
                  return;
                }
                void prepare();
              }}
            >
              {busy === "prepare" ? "Preparing…" : "Verify GitHub"}
            </Button>
          ) : null}
          {open ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || busy !== null}
              onClick={() => void checkNow()}
            >
              {busy === "check" ? "Checking…" : "Check now"}
            </Button>
          ) : null}
        </div>
      </div>

      {open ? (
        <div className="grid gap-2 text-xs text-muted-foreground">
          {verified && verification ? (
            <p>{githubVerificationHowText(verification)}</p>
          ) : (
            <>
              <p>
                Publish this page-specific token where only you can put it on
                GitHub, then check again:
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <code className="max-w-full break-all rounded-md bg-background px-2 py-1 font-mono text-[11px] text-foreground">
                  {instructions?.token ?? verification?.proofToken ?? "…"}
                </code>
                {(instructions?.token || verification?.proofToken) && (
                  <CopyButton
                    value={instructions?.token ?? verification?.proofToken ?? ""}
                    label="Copy token"
                  />
                )}
              </div>
              <ol className="list-decimal space-y-1 pl-4">
                <li>
                  Create a public gist with filename{" "}
                  <code className="font-mono text-foreground">
                    {instructions?.gistFilename ?? GITHUB_PROOF_GIST_FILENAME}
                  </code>{" "}
                  containing the token, or put the token in your bio / profile
                  README.
                </li>
                <li>Click Check now.</li>
              </ol>
            </>
          )}
          {!verified ? (
            <p>
              This proves control of the linked GitHub account only — not
              real-world identity or payment ownership.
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
