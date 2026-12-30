"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { AccentColorPicker } from "@/components/accent-color-picker";
import { CopyButton } from "@/components/copy-button";
import { DonationPageView } from "@/components/donation-page-view";
import { ExportDrawer } from "@/components/export-drawer";
import { AreaField, TextField } from "@/components/form-fields";
import { SlugField } from "@/components/slug-field";
import { LinksEditor } from "@/components/links-editor";
import { PaymentMethodsEditor } from "@/components/payment-methods-editor";
import { PAGE_TITLE_CLASS } from "@/components/site-chrome";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { INTRO_MAX, SESSION_TTL_DAYS, TITLE_MAX } from "@/lib/constants";
import {
  formatLifecycleDate,
  isPageConfirmationExpired,
  isPagePastDeletionDeadline,
} from "@/lib/page-lifecycle";
import type { LinkVerificationManageView } from "@/lib/link-verification/types";
import { draftToContent, pageToDraft, type PageDraft } from "@/lib/types";
import type { PublicPage } from "@/lib/types";
import { publicPageUrlFromOrigin, resolvePublicSiteOrigin } from "@/lib/site-url";
import { draftsEqual } from "@/lib/manage/drafts-equal";
import { saveManageDraft } from "@/lib/manage/save-client";
import {
  clearFieldErrorsForDraftKey,
  normalizeDraftLinks,
  type FieldErrors,
} from "@/lib/validation";

function reviveVerificationDates(
  items: LinkVerificationManageView[]
): LinkVerificationManageView[] {
  return items.map((item) => ({
    ...item,
    verifiedAt: item.verifiedAt ? new Date(item.verifiedAt) : null,
    lastCheckedAt: item.lastCheckedAt ? new Date(item.lastCheckedAt) : null,
  }));
}

export function ManageForm({
  page,
  baseUrl = "",
  initialVerifications = [],
}: {
  page: PublicPage;
  baseUrl?: string;
  initialVerifications?: LinkVerificationManageView[];
}) {
  const router = useRouter();
  const [isNavigating, startTransition] = useTransition();
  const [savedDraft, setSavedDraft] = useState<PageDraft>(() => pageToDraft(page));
  const [draft, setDraft] = useState<PageDraft>(() => pageToDraft(page));
  const [verifications, setVerifications] = useState<LinkVerificationManageView[]>(
    () => reviveVerificationDates(initialVerifications)
  );
  const [lifecycle, setLifecycle] = useState({
    paymentDetailsConfirmedAt: page.paymentDetailsConfirmedAt,
    confirmationDueAt: page.confirmationDueAt,
    deleteAfterAt: page.deleteAfterAt,
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [formWarning, setFormWarning] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [preview, setPreview] = useState(false);
  const [deleteSlug, setDeleteSlug] = useState("");
  const [deleting, setDeleting] = useState(false);
  const isDirty = !draftsEqual(draft, savedDraft);
  const pastDeletion = isPagePastDeletionDeadline(lifecycle);
  const expired = !pastDeletion && isPageConfirmationExpired(lifecycle);
  const mutationsBlocked = pastDeletion;
  const exportContent = draftToContent(draft);
  const pathSlug = exportContent.slug || page.slug;
  const viewFullPageUrl = publicPageUrlFromOrigin(
    resolvePublicSiteOrigin(baseUrl),
    page.publicCode,
    pathSlug
  );

  function update<K extends keyof PageDraft>(key: K, value: PageDraft[K]) {
    const previous = draft[key];
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) =>
      clearFieldErrorsForDraftKey(current, key, previous, value)
    );
    setFormError(null);
    setFormWarning(null);
  }

  function refreshLinkVerifications() {
    void (async () => {
      try {
        const verifyResponse = await fetch("/api/manage/link-verifications");
        if (verifyResponse.ok) {
          const verifyData = (await verifyResponse.json()) as {
            verifications?: LinkVerificationManageView[];
          };
          if (verifyData.verifications) {
            setVerifications(reviveVerificationDates(verifyData.verifications));
          }
        }
      } catch {
        // Keep local verification state if refresh fails.
      }
    })();
  }

  async function confirmPaymentDetails() {
    setConfirming(true);
    setFormError(null);
    try {
      const response = await fetch("/api/manage/confirm-payment-details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = (await response.json()) as {
        error?: string;
        paymentDetailsConfirmedAt?: string | null;
        confirmationDueAt?: string | null;
        deleteAfterAt?: string | null;
      };
      if (!response.ok) {
        setFormError(data.error || "Unable to confirm payment details.");
        return;
      }
      setLifecycle({
        paymentDetailsConfirmedAt: data.paymentDetailsConfirmedAt
          ? new Date(data.paymentDetailsConfirmedAt)
          : null,
        confirmationDueAt: data.confirmationDueAt
          ? new Date(data.confirmationDueAt)
          : null,
        deleteAfterAt: data.deleteAfterAt ? new Date(data.deleteAfterAt) : null,
      });
      setConfirmOpen(false);
      toast.success("Payment details confirmed", {
        description: "Your donation page is active again with a new confirmation deadline.",
      });
      router.refresh();
    } catch {
      setFormError("Unable to confirm payment details. Please try again.");
    } finally {
      setConfirming(false);
    }
  }

  async function save() {
    if (mutationsBlocked) return;
    const links = normalizeDraftLinks(draft.links);
    const submitted =
      links === draft.links ? draft : { ...draft, links };
    if (submitted !== draft) {
      setDraft(submitted);
    }
    setSaving(true);
    setFormError(null);
    setFormWarning(null);
    try {
      const outcome = await saveManageDraft({
        submitted,
        savedDraft,
      });
      if (outcome.kind === "validation_error") {
        setErrors(outcome.errors);
        setFormError(outcome.message);
        return;
      }
      if (outcome.kind === "auth_error" || outcome.kind === "forbidden") {
        setFormError(outcome.message);
        return;
      }
      if (outcome.kind === "rate_limit" || outcome.kind === "server_error") {
        setFormError(outcome.message);
        return;
      }
      if (outcome.kind === "unconfirmed" || outcome.kind === "timeout") {
        setFormWarning(outcome.message);
        return;
      }
      if (outcome.kind === "concurrent_edit") {
        setFormWarning(outcome.message);
        return;
      }

      const savedSlug = outcome.slug;
      const publicCode = outcome.publicCode || page.publicCode;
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
      setFormWarning(null);
      setErrors({});
      router.refresh();
      toast.success("Your page has been updated", {
        description: "Changes are live for visitors.",
        action: {
          label: "View page",
          onClick: () =>
            window.open(
              `/${publicCode}/${savedSlug}`,
              "_blank",
              "noopener,noreferrer"
            ),
        },
      });
      refreshLinkVerifications();
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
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
          <p className="text-sm text-muted-foreground">
            Your Edit Key is the only way to regain access to this page after this session
            expires. Keep it somewhere safe.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ExportDrawer
            page={{ ...page, ...exportContent }}
            pageId={page.id}
            publicCode={page.publicCode}
            publicSlug={page.slug}
            hasUnsavedChanges={isDirty}
            viewFullPageUrl={viewFullPageUrl}
            baseUrl={baseUrl}
            paymentDetailsConfirmedAt={lifecycle.paymentDetailsConfirmedAt}
            confirmationDueAt={lifecycle.confirmationDueAt}
          />
          <Button type="button" variant="outline" className="h-11" onClick={logout} disabled={isNavigating}>
            {isNavigating ? "Logging out…" : "Log out"}
          </Button>
        </div>
      </div>

      {page.status === "deactivated" ? (
        <Alert>
          <AlertTitle>This page has been deactivated</AlertTitle>
          <AlertDescription>
            Bitcoin Donation Page has deactivated this page. You can still edit the saved
            content, but saving will not make the page public again. Only the site operator
            can restore it.
          </AlertDescription>
        </Alert>
      ) : null}

      {pastDeletion ? (
        <Alert variant="destructive">
          <AlertTitle>This page can no longer be recovered</AlertTitle>
          <AlertDescription>
            The permanent deletion deadline has passed
            {lifecycle.deleteAfterAt
              ? ` (${formatLifecycleDate(lifecycle.deleteAfterAt)})`
              : ""}
            . Confirmation and edits are no longer available. The page will be removed
            automatically.
          </AlertDescription>
        </Alert>
      ) : null}

      {expired ? (
        <Alert>
          <AlertTitle>Your donation page has expired</AlertTitle>
          <AlertDescription>
            <p>
              Your payment information has not been confirmed within the required 12 months.
            </p>
            <p className="mt-2">Your page is currently unavailable to visitors.</p>
            <p className="mt-2">
              Confirm that your payment information is still correct to reactivate it.
            </p>
            {lifecycle.deleteAfterAt ? (
              <p className="mt-2">
                Permanent deletion is scheduled for{" "}
                {formatLifecycleDate(lifecycle.deleteAfterAt)}.
              </p>
            ) : null}
          </AlertDescription>
        </Alert>
      ) : null}

      {!pastDeletion ? (
        <section className="grid gap-3 rounded-xl ring-1 ring-border p-4">
          <h2 className="font-medium">Payment information</h2>
          <p className="text-sm text-muted-foreground">
            Last confirmed:{" "}
            {lifecycle.paymentDetailsConfirmedAt
              ? formatLifecycleDate(lifecycle.paymentDetailsConfirmedAt)
              : "Not yet recorded"}
          </p>
          {lifecycle.confirmationDueAt ? (
            <p className="text-sm text-muted-foreground">
              Next confirmation required:{" "}
              {formatLifecycleDate(lifecycle.confirmationDueAt)}
            </p>
          ) : null}
          {isDirty ? (
            <p className="text-sm text-muted-foreground">
              Save your changes before confirming payment details. Confirmation applies to
              the currently published payment information.
            </p>
          ) : null}
          <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
            <AlertDialogTrigger
              render={
                <Button
                  type="button"
                  variant={expired ? "default" : "outline"}
                  className="h-11 w-fit"
                  disabled={confirming || isDirty}
                />
              }
            >
              {confirming
                ? "Confirming…"
                : expired
                  ? "Confirm and reactivate"
                  : "Confirm payment details are correct"}
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirm payment details?</AlertDialogTitle>
                <AlertDialogDescription>
                  Confirm that the payment information on this page is still accurate. This
                  resets the 12-month confirmation deadline and the 18-month deletion
                  deadline.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={confirming}>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    void confirmPaymentDetails();
                  }}
                  disabled={isDirty || confirming}
                >
                  {confirming ? "Confirming…" : "Confirm"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </section>
      ) : null}

      {formWarning ? (
        <Alert>
          <AlertTitle>Save not confirmed</AlertTitle>
          <AlertDescription>{formWarning}</AlertDescription>
        </Alert>
      ) : null}

      {formError ? (
        <Alert variant="destructive">
          <AlertTitle>Could not save</AlertTitle>
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      ) : null}

      {!pastDeletion ? (
        <>
          {preview ? (
            <DonationPageView
              page={{
                ...page,
                ...draftToContent(draft),
                paymentDetailsConfirmedAt: lifecycle.paymentDetailsConfirmedAt,
              }}
              linkVerifications={verifications}
            />
          ) : (
            <div className="grid gap-5">
              <TextField
                id="title"
                label="Page title"
                value={draft.title}
                onChange={(value) => update("title", value)}
                error={errors.title}
                maxLength={TITLE_MAX}
              />
              <AreaField
                id="intro"
                label="Introduction"
                value={draft.intro}
                onChange={(value) => update("intro", value)}
                error={errors.intro}
                maxLength={INTRO_MAX}
              />
              <LinksEditor
                links={draft.links}
                onChange={(links) => update("links", links)}
                linkErrors={errors.linkErrors}
                sectionError={errors.links}
                verificationMode="manage"
                savedLinks={savedDraft.links}
                verifications={verifications}
                onVerificationsChange={setVerifications}
                pageUrl={viewFullPageUrl}
              />
              <SlugField
                id="slug"
                label="Custom URL"
                value={draft.slug}
                onChange={(value) => update("slug", value)}
                error={errors.slug}
                baseUrl={baseUrl}
                publicCode={page.publicCode}
                hint="Changing the readable slug keeps the same public code. Update any links you control if you change it."
                placeholder={savedDraft.slug}
              />
              <AccentColorPicker
                value={draft.accentColor}
                onChange={(value) => update("accentColor", value)}
                error={errors.accentColor}
              />
              <PaymentMethodsEditor
                draft={draft}
                update={update}
                errors={errors}
                idPrefix="manage"
              />
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              className="h-11"
              onClick={() => setPreview((value) => !value)}
            >
              {preview ? "Edit" : "Preview"}
            </Button>
            <Button
              type="button"
              className="h-11"
              onClick={save}
              disabled={saving || !isDirty || mutationsBlocked}
            >
              {saving ? "Saving…" : isDirty ? "Save changes" : "Saved"}
            </Button>
          </div>
        </>
      ) : null}

      {!pastDeletion ? (
        <section className="grid gap-4 rounded-xl ring-1 ring-destructive/30 p-4">
          <h2 className="font-medium">Delete this donation page permanently?</h2>
          <p className="text-sm text-muted-foreground">
            Type the current slug <span className="font-mono">{savedDraft.slug}</span> to
            confirm. This cannot be undone.
          </p>
          <div className="grid gap-2">
            <Label htmlFor="delete-slug">Current slug</Label>
            <Input
              id="delete-slug"
              value={deleteSlug}
              onChange={(event) => setDeleteSlug(event.target.value)}
              className="h-11"
            />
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
