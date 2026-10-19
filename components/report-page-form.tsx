"use client";

import Link from "next/link";
import { useState } from "react";
import { AreaField, Field } from "@/components/form-fields";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ABUSE_CONTACT_EMAIL,
  REPORT_DESCRIPTION_MAX,
  REPORT_REASON_LABELS,
  REPORT_REASONS,
  type ReportReason,
} from "@/lib/reports";
import { cn } from "@/lib/utils";

const selectClassName = cn(
  "h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none",
  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
  "dark:bg-input/30"
);

export function ReportPageForm({
  publicCode,
  slug,
  title,
}: {
  publicCode: string;
  slug: string;
  title: string;
}) {
  const [reason, setReason] = useState<ReportReason | "">("");
  const [description, setDescription] = useState("");
  const [reporterEmail, setReporterEmail] = useState("");
  const [identityProofUrl, setIdentityProofUrl] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!reason) {
      setError("Select a report reason.");
      return;
    }
    setPending(true);
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publicCode,
          reason,
          description,
          reporterEmail: reporterEmail.trim() || undefined,
          identityProofUrl:
            reason === "impersonation" ? identityProofUrl.trim() || undefined : undefined,
        }),
      });
      const data = (await response.json()) as {
        error?: string;
        referenceId?: string;
        id?: string;
      };
      if (!response.ok) {
        setError(data.error || "Unable to submit this report.");
        return;
      }
      setReferenceId(data.referenceId || data.id || null);
    } catch {
      setError("Unable to submit this report.");
    } finally {
      setPending(false);
    }
  }

  if (referenceId) {
    return (
      <Alert>
        <AlertTitle>Report submitted</AlertTitle>
        <AlertDescription className="grid gap-3">
          <p>
            Thank you. The operator will review this report. Keep this reference if you need to
            follow up later:
          </p>
          <p className="break-all font-mono text-sm text-foreground">{referenceId}</p>
          <p>
            For urgent cases you can also email{" "}
            <a
              href={`mailto:${ABUSE_CONTACT_EMAIL}`}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              {ABUSE_CONTACT_EMAIL}
            </a>
            .
          </p>
          <p>
            <Link
              href={`/${publicCode}/${slug}`}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Back to the donation page
            </Link>
          </p>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6">
      <div className="grid gap-1 rounded-lg border border-border px-3 py-3 text-sm">
        <p className="text-xs font-medium text-muted-foreground uppercase">Reporting</p>
        <p className="font-medium">{title}</p>
        <p className="font-mono text-xs text-muted-foreground">
          /{publicCode}/{slug}
        </p>
      </div>

      <Field id="report-reason" label="Reason" required>
        <select
          id="report-reason"
          required
          value={reason}
          onChange={(event) => {
            const next = event.target.value as ReportReason | "";
            setReason(next);
            if (next !== "impersonation") setIdentityProofUrl("");
          }}
          className={selectClassName}
          disabled={pending}
        >
          <option value="">Select a reason</option>
          {REPORT_REASONS.map((value) => (
            <option key={value} value={value}>
              {REPORT_REASON_LABELS[value]}
            </option>
          ))}
        </select>
      </Field>

      <AreaField
        id="report-description"
        label="Description"
        required
        value={description}
        onChange={setDescription}
        maxLength={REPORT_DESCRIPTION_MAX}
        rows={5}
        hint="Explain what is wrong with this page."
      />

      <Field
        id="report-email"
        label="Your email"
        hint="Optional. Only used if the operator needs to follow up."
      >
        <Input
          id="report-email"
          type="email"
          autoComplete="email"
          value={reporterEmail}
          onChange={(event) => setReporterEmail(event.target.value)}
          disabled={pending}
        />
      </Field>

      {reason === "impersonation" ? (
        <Field
          id="report-identity-proof"
          label="Proof of real identity"
          hint="Optional. Link to an official website or profile that shows who you or your organization are."
        >
          <Input
            id="report-identity-proof"
            type="url"
            inputMode="url"
            placeholder="https://"
            value={identityProofUrl}
            onChange={(event) => setIdentityProofUrl(event.target.value)}
            disabled={pending}
          />
        </Field>
      ) : null}

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <Button type="submit" className="h-11" disabled={pending}>
        {pending ? "Submitting…" : "Submit report"}
      </Button>
    </form>
  );
}
