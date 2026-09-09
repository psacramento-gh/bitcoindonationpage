"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { CopyButton } from "@/components/copy-button";
import { AreaField, TextField } from "@/components/form-fields";
import { DonationPageView } from "@/components/donation-page-view";
import { PAGE_TITLE_CLASS } from "@/components/site-chrome";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { INTRO_MAX, LINK_LABEL_MAX, SESSION_TTL_DAYS, TITLE_MAX } from "@/lib/constants";
import { PAYMENT_METHODS } from "@/lib/payment-methods";
import { pageToDraft, type PageDraft } from "@/lib/types";
import type { PublicPage } from "@/lib/types";
import { type FieldErrors } from "@/lib/validation";
import { MethodMeta } from "@/components/method-meta";
import { Field } from "@/components/form-fields";
import { Switch } from "@/components/ui/switch";
import { SlugField } from "@/components/slug-field";
import { useUnsavedChanges } from "@/components/unsaved-changes";

function draftsEqual(a: PageDraft, b: PageDraft): boolean {
  return (Object.keys(a) as (keyof PageDraft)[]).every((key) => a[key] === b[key]);
}

export function ManageForm({ page }: { page: PublicPage }) {
  const router = useRouter();
  const [isNavigating, startTransition] = useTransition();
  const [savedDraft, setSavedDraft] = useState<PageDraft>(() => pageToDraft(page));
  const [draft, setDraft] = useState<PageDraft>(() => pageToDraft(page));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);
  const [deleteSlug, setDeleteSlug] = useState("");
  const [deleting, setDeleting] = useState(false);
  const isDirty = !draftsEqual(draft, savedDraft);
  useUnsavedChanges(isDirty && !isNavigating);

  function update<K extends keyof PageDraft>(key: K, value: PageDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setFormError(null);
  }

  async function save() {
    const submitted = draft;
    setSaving(true);
    setFormError(null);
    try {
      const response = await fetch("/api/manage", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft: submitted }),
      });
      const data = (await response.json()) as { error?: string; errors?: FieldErrors; slug?: string };
      if (!response.ok) {
        setErrors(data.errors ?? {});
        setFormError(data.error || "Unable to save changes.");
        return;
      }
      const savedSlug = data.slug ?? submitted.slug;
      const persisted = { ...submitted, slug: savedSlug };
      setSavedDraft(persisted);
      setDraft((current) => {
        if (draftsEqual(current, submitted)) {
          return persisted;
        }
        if (current.slug === submitted.slug && savedSlug !== submitted.slug) {
          return { ...current, slug: savedSlug };
        }
        return current;
      });
      setFormError(null);
      setErrors({});
      router.refresh();
      toast.success("Your page has been updated", {
        description: "Changes are live for visitors.",
        action: {
          label: "View page",
          onClick: () => window.open(`/${savedSlug}`, "_blank", "noopener,noreferrer"),
        },
      });
    } catch {
      setFormError("Unable to save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    if (isDirty && !window.confirm("Log out and discard your unpublished changes?")) return;
    await fetch("/api/manage/logout", { method: "POST" });
    startTransition(() => {
      router.push("/visit");
      router.refresh();
    });
  }

  async function remove() {
    setDeleting(true);
    setFormError(null);
    try {
      const response = await fetch("/api/manage", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: deleteSlug }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setFormError(data.error || "Unable to delete this page.");
        return;
      }
      startTransition(() => {
        router.push("/");
        router.refresh();
      });
    } catch {
      setFormError("Unable to delete this page. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-2">
          <h1 className={PAGE_TITLE_CLASS}>Manage your page</h1>
          <p className="text-sm text-muted-foreground">
            This browser will remain authorized to edit this page for {SESSION_TTL_DAYS} days.
          </p>
        </div>
        <Button type="button" variant="outline" className="h-11" onClick={logout} disabled={isNavigating}>
          {isNavigating ? "Logging out…" : "Log out"}
        </Button>
      </div>

      {formError ? (
        <Alert variant="destructive">
          <AlertTitle>Could not save</AlertTitle>
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      ) : null}

      {preview ? (
        <DonationPageView page={{ ...page, ...draftToPreview(draft) }} hallmarkIdentity={page.hallmarkIdentity} embedded />
      ) : (
        <div className="grid gap-5">
          <TextField id="title" label="Page title" value={draft.title} onChange={(value) => update("title", value)} error={errors.title} maxLength={TITLE_MAX} />
          <AreaField id="intro" label="Introduction" value={draft.intro} onChange={(value) => update("intro", value)} error={errors.intro} maxLength={INTRO_MAX} />
          <TextField id="externalUrl" label="External link URL" value={draft.externalUrl} onChange={(value) => update("externalUrl", value)} error={errors.externalUrl} />
          <TextField id="externalLinkLabel" label="Link label" value={draft.externalLinkLabel} onChange={(value) => update("externalLinkLabel", value)} error={errors.externalLinkLabel} maxLength={LINK_LABEL_MAX} />
          <SlugField value={draft.slug} onChange={(value) => update("slug", value)} error={errors.slug} currentSlug={savedDraft.slug} onCheckStart={() => { setErrors((current) => ({ ...current, slug: undefined })); setFormError(null); }} />
          <p className="text-sm text-muted-foreground">Changing the URL does not redirect the old link. The previous URL is reserved for 30 days.</p>
          <TextField id="lightningAddress" label="Lightning Address" value={draft.lightningAddress} onChange={(value) => update("lightningAddress", value)} error={errors.lightningAddress} />
          <OptionalEditor enabled={draft.bolt12Enabled} onEnabled={(enabled) => update("bolt12Enabled", enabled)} methodId="bolt12" value={draft.bolt12Offer} onValue={(value) => update("bolt12Offer", value)} error={errors.bolt12Offer} enableLabel="BOLT 12 Offer" />
          <OptionalEditor enabled={draft.silentEnabled} onEnabled={(enabled) => update("silentEnabled", enabled)} methodId="silent" value={draft.silentPaymentAddress} onValue={(value) => update("silentPaymentAddress", value)} error={errors.silentPaymentAddress} enableLabel="Silent Payments" />
          <OptionalEditor enabled={draft.bip47Enabled} onEnabled={(enabled) => update("bip47Enabled", enabled)} methodId="bip47" value={draft.bip47PaymentCode} onValue={(value) => update("bip47PaymentCode", value)} error={errors.bip47PaymentCode} enableLabel="BIP47 Payment Code" />
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" className="h-11" onClick={() => setPreview((value) => !value)}>
          {preview ? "Edit" : "Preview"}
        </Button>
        <Button type="button" className="h-11" onClick={save} disabled={saving || !isDirty}>
          {saving ? "Saving…" : isDirty ? "Save changes" : "Saved"}
        </Button>
      </div>

      <section className="grid gap-4 rounded-xl ring-1 ring-destructive/30 p-4">
        <h2 className="font-medium">Delete this donation page permanently?</h2>
        <p className="text-sm text-muted-foreground">
          Type the current slug <span className="font-mono">{savedDraft.slug}</span> to confirm. This cannot be undone.
        </p>
        <div className="grid gap-2">
          <Label htmlFor="delete-slug">Current slug</Label>
          <Input id="delete-slug" value={deleteSlug} onChange={(event) => setDeleteSlug(event.target.value)} className="h-11" />
        </div>
        <Button
          type="button"
          variant="destructive"
          className="h-11 w-fit"
          onClick={remove}
          disabled={deleting || isNavigating || deleteSlug !== savedDraft.slug}
        >
          {deleting || isNavigating ? "Deleting…" : "Delete page"}
        </Button>
      </section>
    </div>
  );
}

function draftToPreview(draft: PageDraft) {
  return {
    slug: draft.slug.trim(),
    title: draft.title.trim(),
    intro: draft.intro.trim(),
    externalUrl: draft.externalUrl.trim() || null,
    externalLinkLabel: draft.externalLinkLabel.trim() || null,
    lightningAddress: draft.lightningAddress.trim(),
    bolt12Offer: draft.bolt12Enabled ? draft.bolt12Offer.trim() || null : null,
    silentPaymentAddress: draft.silentEnabled ? draft.silentPaymentAddress.trim() || null : null,
    bip47PaymentCode: draft.bip47Enabled ? draft.bip47PaymentCode.trim() || null : null,
  };
}

function OptionalEditor({
  enabled,
  onEnabled,
  methodId,
  value,
  onValue,
  error,
  enableLabel,
}: {
  enabled: boolean;
  onEnabled: (enabled: boolean) => void;
  methodId: "bolt12" | "silent" | "bip47";
  value: string;
  onValue: (value: string) => void;
  error?: string;
  enableLabel: string;
}) {
  const method = PAYMENT_METHODS[methodId];
  return (
    <div className="grid gap-4 rounded-xl p-4 ring-1 ring-foreground/10">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={`manage-${methodId}`} className="text-sm font-medium">
          {enableLabel}
        </label>
        <Switch id={`manage-${methodId}`} checked={enabled} onCheckedChange={onEnabled} />
      </div>
      {enabled ? (
        <div className="grid gap-4">
          <MethodMeta method={method} />
          <Field id={`${methodId}-value`} label={method.inputLabel} error={error}>
            <textarea
              id={`${methodId}-value`}
              value={value}
              onChange={(event) => onValue(event.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${methodId}-value-error` : undefined}
              spellCheck={false}
              autoCapitalize="none"
              autoCorrect="off"
              className="min-h-24 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 font-mono text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </Field>
        </div>
      ) : null}
    </div>
  );
}

export function VisitForm() {
  const router = useRouter();
  const [isNavigating, startTransition] = useTransition();
  const [editKey, setEditKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ editKey }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "Edit Key not recognized.");
        return;
      }
      startTransition(() => {
        router.push("/manage");
        router.refresh();
      });
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="grid gap-5" onSubmit={onSubmit}>
      <div className="grid gap-2">
        <h1 className={PAGE_TITLE_CLASS}>Edit your page</h1>
        <p className="text-sm text-muted-foreground">
          Paste your Edit Key. After a successful check, this browser can manage the page for {SESSION_TTL_DAYS} days.
        </p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="editKey">Edit Key</Label>
        <Input
          id="editKey"
          value={editKey}
          onChange={(event) => setEditKey(event.target.value)}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          className="h-11 font-mono"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "editKey-error" : undefined}
        />
        {error ? (
          <p id="editKey-error" className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
      </div>
      <Button type="submit" className="h-11 w-fit" disabled={submitting || isNavigating || !editKey.trim()}>
        {submitting || isNavigating ? "Checking…" : "Continue"}
      </Button>
    </form>
  );
}

export function UrlCopy({ url }: { url: string }) {
  return <CopyButton value={url} label="Copy URL" />;
}

