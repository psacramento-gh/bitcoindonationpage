"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LegalMarkdown } from "@/components/legal-markdown";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { LegalDocumentKind } from "@/lib/legal/types";

export function AdminLegalEditor({
  kind,
  initialMarkdown,
  nextVersion,
}: {
  kind: LegalDocumentKind;
  initialMarkdown: string;
  nextVersion: string;
}) {
  const router = useRouter();
  const [markdown, setMarkdown] = useState(initialMarkdown);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function publish() {
    setPublishing(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/legal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, bodyMarkdown: markdown }),
      });
      const data = (await response.json()) as { error?: string; version?: string };
      if (!response.ok) {
        setError(data.error || "Unable to publish this version.");
        return;
      }
      router.refresh();
    } catch {
      setError("Unable to publish this version.");
    } finally {
      setPublishing(false);
    }
  }

  const label = kind === "terms" ? "Terms of service" : "Privacy policy";

  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <label htmlFor={`legal-body-${kind}`} className="text-sm font-medium">
          New {label} (version {nextVersion})
        </label>
        <Textarea
          id={`legal-body-${kind}`}
          value={markdown}
          onChange={(event) => setMarkdown(event.target.value)}
          rows={18}
          className="font-mono text-xs leading-5"
        />
      </div>

      <div className="grid gap-2">
        <p className="text-sm font-medium">Preview</p>
        <div className="rounded-lg border border-border bg-background p-4 text-sm leading-6">
          <LegalMarkdown markdown={markdown || "_Nothing to preview yet._"} />
        </div>
      </div>

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Publish failed</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <div>
        <Button
          type="button"
          onClick={() => void publish()}
          disabled={publishing || !markdown.trim()}
        >
          {publishing ? "Publishing…" : `Publish version ${nextVersion}`}
        </Button>
      </div>
    </div>
  );
}
