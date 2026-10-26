"use client";

import Link from "next/link";
import { useLinkStatus } from "next/link";
import { useEffect, useRef, useState } from "react";
import { AccentColorPicker } from "@/components/accent-color-picker";
import { CopyButton } from "@/components/copy-button";
import { DonationPageView } from "@/components/donation-page-view";
import { AreaField, TextField } from "@/components/form-fields";
import { SlugField } from "@/components/slug-field";
import { LinksEditor } from "@/components/links-editor";
import { PaymentMethodsEditor } from "@/components/payment-methods-editor";
import { PAGE_TITLE_CLASS } from "@/components/site-chrome";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { INTRO_MAX, TITLE_MAX } from "@/lib/constants";
import { generateEditKey } from "@/lib/crypto";
import { privacyPath, termsPath } from "@/lib/legal/paths";
import { slugFormatError } from "@/lib/slugs";
import {
  draftToContent,
  emptyDraft,
  type PageDraft,
} from "@/lib/types";
import {
  clearFieldErrorsForDraftKey,
  firstError,
  firstInvalidCreateFieldId,
  focusFieldById,
  mergeFieldErrors,
  normalizeDraftLinks,
  validateCreateStep0,
  validateDraftPaymentMethods,
  validatePageContent,
  type FieldErrors,
} from "@/lib/validation";
import { cn } from "@/lib/utils";

const STEPS = [
  "Page information",
  "Payment methods",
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

type Step = 0 | 1 | 2 | 3 | 4;

export function CreateWizard({
  baseUrl = "",
  initialPublicCode,
  termsVersion,
  privacyVersion,
}: {
  baseUrl?: string;
  initialPublicCode: string;
  termsVersion: string;
  privacyVersion: string;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousStepRef = useRef<Step | null>(null);
  const [step, setStep] = useState<Step>(0);
  const [draft, setDraft] = useState<PageDraft>(emptyDraft);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [editKey, setEditKey] = useState<string | null>(null);
  const [acknowledged, setAcknowledged] = useState(false);
  const [paymentDetailsAcknowledged, setPaymentDetailsAcknowledged] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publicUrl, setPublicUrl] = useState<string | null>(null);
  const [publishedPath, setPublishedPath] = useState<string | null>(null);
  /** Server-allocated public code so the Custom URL preview matches SSR (see /create). */
  const [publicCode] = useState(initialPublicCode);
  const [bolt12Resolving, setBolt12Resolving] = useState(false);
  const [bip47Resolving, setBip47Resolving] = useState(false);
  const [renderedStep, setRenderedStep] = useState(step);
  const [animateStepEnter, setAnimateStepEnter] = useState(false);
  if (step !== renderedStep) {
    setRenderedStep(step);
    setAnimateStepEnter(true);
  }

  useEffect(() => {
    if (previousStepRef.current === null) {
      previousStepRef.current = step;
      return;
    }
    if (previousStepRef.current === step) return;
    previousStepRef.current = step;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, left: 0, behavior: reduceMotion ? "instant" : "smooth" });
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  const continuePending = step === 1 && (bolt12Resolving || bip47Resolving);

  function update<K extends keyof PageDraft>(key: K, value: PageDraft[K]) {
    const previous = draft[key];
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) =>
      clearFieldErrorsForDraftKey(current, key, previous, value)
    );
    setFormError(null);
  }

  function showStepErrors(nextErrors: FieldErrors, focusStep: 0 | 1) {
    setErrors(nextErrors);
    const message = firstError(nextErrors);
    if (message) {
      setFormError(message);
      focusFieldById(firstInvalidCreateFieldId(focusStep, nextErrors, draft));
      return true;
    }
    setErrors({});
    return false;
  }

  function goNext() {
    if (continuePending) return;
    setFormError(null);
    if (step === 0) {
      const links = normalizeDraftLinks(draft.links);
      const stepDraft = { ...draft, links };
      const nextErrors = validateCreateStep0(stepDraft);
      const normalized = draft.slug.trim().toLowerCase();
      const slugError = slugFormatError(normalized);
      if (slugError) nextErrors.slug = slugError;
      if (links !== draft.links) {
        update("links", links);
      }
      if (showStepErrors(nextErrors, 0)) return;
      setErrors({});
      update("slug", normalized);
      setStep(1);
      return;
    }
    if (step === 1) {
      const nextErrors = validateDraftPaymentMethods(draft);
      if (showStepErrors(nextErrors, 1)) return;
      setErrors({});
      setEditKey((current) => current ?? generateEditKey());
      setStep(2);
      return;
    }
    if (step === 2) {
      const content = draftToContent(draft);
      const nextErrors = mergeFieldErrors(
        validatePageContent(content),
        validateDraftPaymentMethods(draft)
      );
      const message = firstError(nextErrors);
      if (message) {
        setErrors(nextErrors);
        setFormError(message);
        const pageInfoError =
          Boolean(nextErrors.title) ||
          Boolean(nextErrors.intro) ||
          Boolean(nextErrors.slug) ||
          Boolean(nextErrors.links) ||
          Boolean(nextErrors.linkErrors?.some((row) => row.label || row.url));
        if (pageInfoError) {
          setStep(0);
          focusFieldById(firstInvalidCreateFieldId(0, nextErrors, draft));
        } else {
          setStep(1);
          focusFieldById(firstInvalidCreateFieldId(1, nextErrors, draft));
        }
        return;
      }
      setErrors({});
      setEditKey((current) => current ?? generateEditKey());
      setStep(3);
    }
  }

  async function publish() {
    if (!editKey || !acknowledged || !paymentDetailsAcknowledged || !termsAccepted) {
      return;
    }
    const links = normalizeDraftLinks(draft.links);
    const submitted =
      links === draft.links ? draft : { ...draft, links };
    if (submitted !== draft) {
      setDraft(submitted);
    }
    setPublishing(true);
    setFormError(null);
    try {
      const response = await fetch("/api/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          draft: submitted,
          editKey,
          acknowledged: true,
          paymentDetailsAcknowledged: true,
          termsAccepted: true,
          termsVersion,
          privacyVersion,
          publicCode,
        }),
      });
      const data = (await response.json()) as {
        publicCode?: string;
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
      if (!data.publicCode || !data.slug) {
        setFormError("Unable to publish this page. Please try again.");
        return;
      }
      const path = `/${data.publicCode}/${data.slug}`;
      setPublishedPath(path);
      setPublicUrl(`${window.location.origin}${path}`);
      setStep(4);
    } catch {
      setFormError("Unable to publish this page. Please try again.");
    } finally {
      setPublishing(false);
    }
  }

  const content = draftToContent(draft);

  return (
    <div className="grid gap-8">
      <div className="flex items-baseline justify-between gap-3">
        <h1 ref={headingRef} tabIndex={-1} className={PAGE_TITLE_CLASS}>
          {STEPS[step]}
        </h1>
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

      {formError ? (
        <Alert variant="destructive">
          <AlertTitle>Check this step</AlertTitle>
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      ) : null}

      <div
        key={step}
        className={
          animateStepEnter
            ? step === 4
              ? "wizard-step wizard-step-arrive"
              : "wizard-step"
            : undefined
        }
      >
      {step === 0 ? (
        <div className="grid gap-5">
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
            required
            hint={`Plain text, up to ${INTRO_MAX} characters. Line breaks are preserved.`}
          />
          <LinksEditor
            links={draft.links}
            onChange={(links) => update("links", links)}
            linkErrors={errors.linkErrors}
            sectionError={errors.links}
            verificationMode="create"
          />
          <SlugField
            id="slug"
            label="Custom URL"
            value={draft.slug}
            onChange={(value) => update("slug", value)}
            error={errors.slug}
            required
            baseUrl={baseUrl}
            publicCode={publicCode}
            hint="Lowercase letters, numbers, and hyphens. 3–48 characters."
            placeholder="bitcoin-research"
          />
          <AccentColorPicker
            value={draft.accentColor}
            onChange={(value) => update("accentColor", value)}
            error={errors.accentColor}
          />
        </div>
      ) : null}

      {step === 1 ? (
        <PaymentMethodsEditor
          draft={draft}
          update={update}
          errors={errors}
          idPrefix="create"
          intro="Choose any payment methods your wallet supports. At least one is required to publish."
          onBolt12ResolvingChange={setBolt12Resolving}
          onBip47ResolvingChange={setBip47Resolving}
        />
      ) : null}

      {step === 2 ? (
        <DonationPageView
          page={content}
          showPaymentConfirmationDisclaimer={false}
        />
      ) : null}

      {step === 3 && editKey ? (
        <div className="grid gap-5">
          <Alert>
            <AlertTitle>Save your Edit Key</AlertTitle>
            <AlertDescription>
              <p>
                Keep your Edit Key safe. If you lose it, you will no longer be able to
                update this page.
              </p>
              <p className="mt-2">
                You can always create a new page with current information, but you will
                need to update or remove any links pointing to the old page yourself.
              </p>
            </AlertDescription>
          </Alert>
          <Alert>
            <AlertTitle>Confirm payment details every 12 months</AlertTitle>
            <AlertDescription>
              <p>
                Because this service does not collect contact information, it cannot send
                reminders. You must confirm that your payment information remains accurate at
                least once every 12 months.
              </p>
              <p className="mt-2">
                Unconfirmed pages become inactive after 12 months. Pages that remain
                unconfirmed are permanently deleted after 18 months.
              </p>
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
              checked={paymentDetailsAcknowledged}
              onCheckedChange={(checked) =>
                setPaymentDetailsAcknowledged(checked === true)
              }
              className="mt-0.5"
            />
            <span>
              I confirm that the payment information I submitted is correct and that I will
              confirm it again within 12 months.
            </span>
          </label>
          <label className="flex items-start gap-3 text-sm">
            <Checkbox
              checked={acknowledged}
              onCheckedChange={(checked) => setAcknowledged(checked === true)}
              className="mt-0.5"
            />
            <span>
              I understand that losing my Edit Key means I can no longer update this page.
            </span>
          </label>
          <label className="flex items-start gap-3 text-sm">
            <Checkbox
              checked={termsAccepted}
              onCheckedChange={(checked) => setTermsAccepted(checked === true)}
              className="mt-0.5"
            />
            <span>
              I have read and accept the{" "}
              <Link
                href={termsPath(termsVersion)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Terms of service
              </Link>{" "}
              and{" "}
              <Link
                href={privacyPath(privacyVersion)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Privacy policy
              </Link>
              .
            </span>
          </label>
        </div>
      ) : null}

      {step === 4 && publicUrl && publishedPath ? (
        <div className="grid gap-5">
          <Alert>
            <AlertTitle>Your donation page is live</AlertTitle>
            <AlertDescription>
              Share this URL. Payments go directly to your wallet.
            </AlertDescription>
          </Alert>
          <Alert>
            <AlertTitle>Test your page before sharing it</AlertTitle>
            <AlertDescription>
              Open your page and send yourself a small test payment using each
              payment method you added. Confirm in your wallet that each payment
              arrives.
            </AlertDescription>
          </Alert>
          <p className="break-all font-mono text-sm">{publicUrl}</p>
          <div className="flex flex-wrap gap-3">
            <CopyButton value={publicUrl} label="Copy URL" />
            <Button nativeButton={false} render={<Link href={publishedPath} />} className="h-11">
              Visit page
              <VisitPagePendingDot />
            </Button>
          </div>
        </div>
      ) : null}
      </div>

      {step < 2 ? (
        <form
          className="contents"
          onSubmit={(event) => {
            event.preventDefault();
            void goNext();
          }}
          noValidate
        >
          <div className="flex flex-wrap gap-3">
            {step > 0 ? (
              <Button
                type="button"
                variant="outline"
                className="h-11"
                onClick={() => setStep((current) => (current - 1) as Step)}
              >
                Back
              </Button>
            ) : null}
            <Button type="submit" className="h-11" disabled={continuePending}>
              {bolt12Resolving || bip47Resolving ? "Resolving…" : "Continue"}
            </Button>
          </div>
        </form>
      ) : (
      <div className="flex flex-wrap gap-3">
        {step > 0 && step < 4 ? (
          <Button type="button" variant="outline" className="h-11" onClick={() => setStep((current) => (current - 1) as Step)}>
            Back
          </Button>
        ) : null}
        {step === 2 ? (
          <Button type="button" className="h-11" onClick={goNext}>
            Continue
          </Button>
        ) : null}
        {step === 3 ? (
          <Button
            type="button"
            className="h-11"
            onClick={publish}
            disabled={
              !acknowledged ||
              !paymentDetailsAcknowledged ||
              !termsAccepted ||
              publishing
            }
          >
            {publishing ? "Publishing…" : "Publish"}
          </Button>
        ) : null}
      </div>
      )}
    </div>
  );
}
