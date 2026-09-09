"use client";

import Link from "next/link";
import { useLinkStatus } from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { DonationPageView } from "@/components/donation-page-view";
import { AreaField, Field, TextField } from "@/components/form-fields";
import { MethodMeta } from "@/components/method-meta";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { INTRO_MAX, LINK_LABEL_MAX, TITLE_MAX } from "@/lib/constants";
import { generateEditKey, hallmarkIdentityFromEditKey } from "@/lib/crypto";
import { PAYMENT_METHODS } from "@/lib/payment-methods";
import { slugFormatError } from "@/lib/slugs";
import {
  draftToContent,
  emptyDraft,
  type PageDraft,
} from "@/lib/types";
import {
  firstError,
  validateBip47PaymentCode,
  validateBolt12Offer,
  validateIntro,
  validateExternalUrl,
  validateLightningAddress,
  validateLinkLabel,
  validatePageContent,
  validateSilentPaymentAddress,
  validateTitle,
  type FieldErrors,
} from "@/lib/validation";
import { CopyButton } from "@/components/copy-button";
import { PAGE_TITLE_CLASS } from "@/components/site-chrome";
import { cn } from "@/lib/utils";
import { SlugField } from "@/components/slug-field";
import { useUnsavedChanges } from "@/components/unsaved-changes";
import { checkSlugAvailability } from "@/lib/slug-availability";
import { DRAFT_STORAGE_KEY, parseSavedDraft, serializeDraft } from "@/lib/draft-storage";

const STEPS = [
  "Page information",
  "Lightning Address",
  "Other methods",
  "Preview",
  "Save Edit Key",
  "Live",
] as const;

function VisitPagePendingDot() {
  const { pending } = useLinkStatus();

  return (
    <span
      aria-hidden
      className={cn("link-pending-dot ml-2 size-1.5 shrink-0 rounded-full bg-current", pending && "is-pending")}
    />
  );
}

type Step = 0 | 1 | 2 | 3 | 4 | 5;

const subscribeHydration = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

function readDraft() {
  try { return parseSavedDraft(sessionStorage.getItem(DRAFT_STORAGE_KEY)); }
  catch { return null; }
}

function suggestSlug(title: string) {
  const slug = title.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48).replace(/-$/, "");
  return slugFormatError(slug) ? "" : slug;
}

export function CreateWizard() {
  const ready = useSyncExternalStore(subscribeHydration, clientReady, serverReady);
  if (!ready) return <p role="status" className="text-sm text-muted-foreground">Loading your draft…</p>;
  return <CreateWizardForm />;
}

function CreateWizardForm() {
  const [restoredDraft] = useState(readDraft);
  const [storageFailed, setStorageFailed] = useState(false);
  const [step, setStep] = useState<Step>(0);
  const [draft, setDraft] = useState<PageDraft>(() => restoredDraft ?? emptyDraft());
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [editKey, setEditKey] = useState<string | null>(null);
  const [acknowledged, setAcknowledged] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publicUrl, setPublicUrl] = useState<string | null>(null);
  const [slugChecking, setSlugChecking] = useState(false);

  const hallmarkIdentity = useMemo(
    () => (editKey ? hallmarkIdentityFromEditKey(editKey) : "preview"),
    [editKey]
  );

  const headingRef = useRef<HTMLHeadingElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const pendingNext = useRef(false);
  const publishInFlight = useRef(false);
  const hasDraft = JSON.stringify(draft) !== JSON.stringify(emptyDraft());
  useUnsavedChanges(step < 5 && hasDraft);
  useEffect(() => { headingRef.current?.focus(); }, [step]);
  useEffect(() => { if (formError) errorRef.current?.focus(); }, [formError, errors]);

  function replaceDraft(next: PageDraft) {
    setDraft(next);
    try {
      sessionStorage.setItem(DRAFT_STORAGE_KEY, serializeDraft(next));
      setStorageFailed(false);
    } catch { setStorageFailed(true); }
  }

  function update<K extends keyof PageDraft>(key: K, value: PageDraft[K]) {
    const next = { ...draft, [key]: value };
    if (key === "title" && (!draft.slug || draft.slug === suggestSlug(draft.title))) {
      next.slug = suggestSlug(String(value));
    }
    replaceDraft(next);
    setErrors((current) => ({ ...current, [key]: undefined }));
    setFormError(null);
  }

  async function checkSlug(slug: string): Promise<string | null> {
    const formatError = slugFormatError(slug);
    if (formatError) return formatError;
    setSlugChecking(true);
    try { return await checkSlugAvailability(slug); }
    finally { setSlugChecking(false); }
  }

  async function goNext() {
    if (pendingNext.current) return;
    pendingNext.current = true;
    try { await advance(); }
    finally { pendingNext.current = false; }
  }

  async function advance() {
    setFormError(null);
    if (step === 0) {
      const nextErrors: FieldErrors = {};
      const title = validateTitle(draft.title);
      if (!title.ok) nextErrors.title = title.error;
      const intro = validateIntro(draft.intro);
      if (!intro.ok) nextErrors.intro = intro.error;
      const label = validateLinkLabel(draft.externalLinkLabel, draft.externalUrl);
      if (!label.ok) nextErrors.externalLinkLabel = label.error;
      const formatError = slugFormatError(draft.slug.trim().toLowerCase());
      if (formatError) nextErrors.slug = formatError;
      if (draft.externalUrl) {
        const url = validateExternalUrl(draft.externalUrl);
        if (!url.ok) nextErrors.externalUrl = url.error;
      }
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length) {
        setFormError(firstError(nextErrors));
        return;
      }
      const slugError = await checkSlug(draft.slug.trim().toLowerCase());
      if (slugError) {
        setErrors({ slug: slugError });
        setFormError(slugError);
        return;
      }
      update("slug", draft.slug.trim().toLowerCase());
      setStep(1);
      return;
    }
    if (step === 1) {
      const lightning = validateLightningAddress(draft.lightningAddress);
      const nextErrors: FieldErrors = lightning.ok
        ? {}
        : { lightningAddress: lightning.error };
      setErrors(nextErrors);
      if (!lightning.ok) {
        setFormError(lightning.error);
        return;
      }
      setStep(2);
      return;
    }
    if (step === 2) {
      const nextErrors: FieldErrors = {};
      if (draft.bolt12Enabled) {
        const result = validateBolt12Offer(draft.bolt12Offer);
        if (!result.ok) nextErrors.bolt12Offer = result.error;
      }
      if (draft.silentEnabled) {
        const result = validateSilentPaymentAddress(draft.silentPaymentAddress);
        if (!result.ok) nextErrors.silentPaymentAddress = result.error;
      }
      if (draft.bip47Enabled) {
        const result = validateBip47PaymentCode(draft.bip47PaymentCode);
        if (!result.ok) nextErrors.bip47PaymentCode = result.error;
      }
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length) {
        setFormError(firstError(nextErrors));
        return;
      }
      setEditKey((current) => current ?? generateEditKey());
      setStep(3);
      return;
    }
    if (step === 3) {
      const content = draftToContent(draft);
      const nextErrors = validatePageContent(content);
      setErrors(nextErrors);
      const previewError = firstError(nextErrors);
      if (previewError) {
        setFormError(previewError);
        return;
      }
      setEditKey((current) => current ?? generateEditKey());
      setStep(4);
    }
  }

  async function publish() {
    if (!editKey || !acknowledged || publishInFlight.current) return;
    publishInFlight.current = true;
    setPublishing(true);
    setFormError(null);
    try {
      const response = await fetch("/api/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft, editKey, acknowledged: true }),
      });
      const data = (await response.json()) as {
        slug?: string;
        error?: string;
        errors?: FieldErrors;
      };
      if (!response.ok) {
        setErrors(data.errors ?? {});
        setFormError(data.error || "Unable to publish this page.");
        if (data.errors && (data.errors.title || data.errors.slug || data.errors.intro)) {
          setStep(0);
        }
        return;
      }
      const origin = window.location.origin;
      setPublicUrl(`${origin}/${data.slug}`);
      try { sessionStorage.removeItem(DRAFT_STORAGE_KEY); } catch { /* Storage may be unavailable. */ }
      setStep(5);
    } catch {
      setFormError("Unable to publish this page. Please try again.");
    } finally {
      publishInFlight.current = false;
      setPublishing(false);
    }
  }

  const content = draftToContent(draft);

  return (
    <form className="grid gap-8" onSubmit={(event) => { event.preventDefault(); if (step < 4) void goNext(); else if (step === 4) void publish(); }}>
      <div className="flex items-baseline justify-between gap-3">
        <h1 ref={headingRef} tabIndex={-1} className={cn(PAGE_TITLE_CLASS, "outline-none")}>{STEPS[step]}</h1>
        <p className="text-sm text-muted-foreground">
          Step {step + 1} of {STEPS.length}
        </p>
        <ol className="sr-only">
          {STEPS.map((name, index) => (
            <li key={name} aria-current={index === step ? "step" : undefined}>
              {name}
            </li>
          ))}
        </ol>
      </div>

      {step < 5 ? <p className="text-sm text-muted-foreground" role="status">
        {storageFailed ? "Your browser could not save this draft. Keep this tab open until you publish." : restoredDraft ? "Your draft has been restored. Review the details before publishing. Edit Keys are not saved in this browser." : "Your draft stays in this browser tab so you can return to it. Save your Edit Key separately when prompted."}
      </p> : null}

      {formError ? (
        <Alert ref={errorRef} tabIndex={-1} variant="destructive">
          <AlertTitle>Check this step</AlertTitle>
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      ) : null}

      {step === 0 ? (
        <fieldset disabled={slugChecking} className="grid min-w-0 gap-5">
          <TextField
            id="title"
            label="Page title"
            value={draft.title}
            onChange={(value) => update("title", value)}
            error={errors.title}
            maxLength={TITLE_MAX}
            hint={`Plain text, up to ${TITLE_MAX} characters.`}
          />
          <AreaField
            id="intro"
            label="Introduction"
            value={draft.intro}
            onChange={(value) => update("intro", value)}
            error={errors.intro}
            maxLength={INTRO_MAX}
            hint={`Plain text, up to ${INTRO_MAX} characters. Line breaks are preserved.`}
          />
          <TextField
            id="externalUrl"
            label="External link URL (optional)"
            value={draft.externalUrl}
            onChange={(value) => update("externalUrl", value)}
            error={errors.externalUrl}
            placeholder="https://"
          />
          <TextField
            id="externalLinkLabel"
            label="Link label (optional)"
            value={draft.externalLinkLabel}
            onChange={(value) => update("externalLinkLabel", value)}
            error={errors.externalLinkLabel}
            maxLength={LINK_LABEL_MAX}
            placeholder="My website"
          />
          <SlugField value={draft.slug} onChange={(value) => update("slug", value)} error={errors.slug} onCheckStart={() => { setErrors((current) => ({ ...current, slug: undefined })); setFormError(null); }} />
        </fieldset>
      ) : null}

      {step === 1 ? (
        <div className="grid gap-5">
          <MethodMeta method={PAYMENT_METHODS.lightning} />
          <TextField
            id="lightningAddress"
            label="Lightning Address"
            value={draft.lightningAddress}
            onChange={(value) => update("lightningAddress", value)}
            error={errors.lightningAddress}
            placeholder={PAYMENT_METHODS.lightning.placeholder}
            hint="Enter the Lightning Address shown by your wallet, such as you@example.com. Format is checked; reachability is not."
          />
        </div>
      ) : null}

      {step === 2 ? (
        <div className="grid gap-6">
          <p className="text-sm text-muted-foreground">
            Lightning Address is enough to publish. Add other methods only if your wallet provides them.
          </p>
          <OptionalMethod
            enabled={draft.bolt12Enabled}
            onEnabled={(enabled) => update("bolt12Enabled", enabled)}
            methodId="bolt12"
            value={draft.bolt12Offer}
            onValue={(value) => update("bolt12Offer", value)}
            error={errors.bolt12Offer}
            enableLabel="Add BOLT 12"
          />
          <OptionalMethod
            enabled={draft.silentEnabled}
            onEnabled={(enabled) => update("silentEnabled", enabled)}
            methodId="silent"
            value={draft.silentPaymentAddress}
            onValue={(value) => update("silentPaymentAddress", value)}
            error={errors.silentPaymentAddress}
            enableLabel="Add Silent Payments"
          />
          <OptionalMethod
            enabled={draft.bip47Enabled}
            onEnabled={(enabled) => update("bip47Enabled", enabled)}
            methodId="bip47"
            value={draft.bip47PaymentCode}
            onValue={(value) => update("bip47PaymentCode", value)}
            error={errors.bip47PaymentCode}
            enableLabel="Add BIP47"
          />
        </div>
      ) : null}

      {step === 3 ? (
        <DonationPageView page={content} hallmarkIdentity={hallmarkIdentity} embedded />
      ) : null}

      {step === 4 && editKey ? (
        <div className="grid gap-5">
          <Alert>
            <AlertTitle>Save your Edit Key</AlertTitle>
            <AlertDescription>
              This is the only credential required to edit or delete your donation page.
              Save it in your password manager. We cannot recover it if you lose it.
            </AlertDescription>
          </Alert>
          <div className="grid gap-3 rounded-xl bg-muted/50 p-4">
            <label htmlFor="edit-key-value" className="text-sm font-medium">
              Edit Key
            </label>
            <Input
              id="edit-key-value"
              readOnly
              value={editKey}
              onFocus={(event) => event.currentTarget.select()}
              spellCheck={false}
              autoComplete="off"
              className="h-11 font-mono text-sm"
            />
            <CopyButton value={editKey} label="Copy Edit Key" />
          </div>
          <label className="flex items-start gap-3 text-sm">
            <Checkbox
              checked={acknowledged}
              onCheckedChange={(checked) => setAcknowledged(checked === true)}
              className="mt-0.5"
            />
            <span>I understand that this Edit Key cannot be recovered.</span>
          </label>
        </div>
      ) : null}

      {step === 5 && publicUrl ? (
        <div className="grid gap-5">
          <Alert>
            <AlertTitle>Your donation page is live</AlertTitle>
            <AlertDescription>
              Share this URL. Payments go directly to your wallet.
            </AlertDescription>
          </Alert>
          <p className="break-all font-mono text-sm">{publicUrl}</p>
          <div className="flex flex-wrap gap-3">
            <CopyButton value={publicUrl} label="Copy URL" />
            <Button nativeButton={false} render={<Link href={`/${content.slug}`} />} className="h-11">
              Visit page
              <VisitPagePendingDot />
            </Button>
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3">
        {step > 0 && step < 5 ? (
          <Button type="button" variant="outline" className="h-11" disabled={publishing || slugChecking} onClick={() => setStep((current) => (current - 1) as Step)}>
            Back
          </Button>
        ) : null}
        {step < 3 ? (
          <Button type="submit" className="h-11" disabled={slugChecking}>
            {slugChecking ? "Checking URL…" : "Continue"}
          </Button>
        ) : null}
        {step === 3 ? (
          <Button type="submit" className="h-11">
            Continue to Edit Key
          </Button>
        ) : null}
        {step === 4 ? (
          <Button
            type="submit"
            className="h-11"
            disabled={!acknowledged || publishing}
          >
            {publishing ? "Publishing…" : "Publish donation page"}
          </Button>
        ) : null}
      </div>
    </form>
  );
}

function OptionalMethod({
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
    <div className="grid gap-4 rounded-xl ring-1 ring-foreground/10 p-4">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={`${methodId}-toggle`} className="text-sm font-medium">
          {enableLabel}
        </label>
        <Switch
          id={`${methodId}-toggle`}
          checked={enabled}
          onCheckedChange={onEnabled}
        />
      </div>
      {enabled ? (
        <div className="grid gap-4">
          <MethodMeta method={method} />
          <Field id={methodId} label={method.inputLabel} hint={method.expectedFormat} error={error}>
            <textarea
              id={methodId}
              value={value}
              onChange={(event) => onValue(event.target.value)}
              placeholder={method.placeholder}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${methodId}-error` : `${methodId}-hint`}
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

