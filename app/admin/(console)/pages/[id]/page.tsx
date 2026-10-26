import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminModerationActions } from "@/components/admin-moderation-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatBip353Display } from "@/lib/bip353";
import { requireAdminSession } from "@/lib/admin-session";
import {
  getAdminPage,
  listLinkVerificationsForAdmin,
  listPageReportsForPage,
} from "@/lib/db/queries";
import { verificationMethodLabel } from "@/lib/link-verification/labels";
import { findVerificationForUrl } from "@/lib/link-verification/match";
import { PAYMENT_METHODS } from "@/lib/payment-methods";
import { formatModerationDate, formatModerationHistoryLine } from "@/lib/moderation";
import { privacyPath, termsPath } from "@/lib/legal";
import {
  adminAvailabilityLabel,
  formatLifecycleDate,
} from "@/lib/page-lifecycle";
import {
  REPORT_REASON_LABELS,
  REPORT_STATUS_LABELS,
} from "@/lib/reports";

export const metadata: Metadata = {
  title: "Inspect page",
  robots: { index: false, follow: false },
};

type Props = {
  params: Promise<{ id: string }>;
};

export default async function AdminPageDetailPage({ params }: Props) {
  await requireAdminSession();
  const { id } = await params;
  const page = await getAdminPage(id);
  if (!page) notFound();
  const [reports, linkVerifications] = await Promise.all([
    listPageReportsForPage(page.id),
    listLinkVerificationsForAdmin(page.id),
  ]);

  const payments = [
    page.lightningAddress.trim()
      ? { method: PAYMENT_METHODS.lightning, value: page.lightningAddress }
      : null,
    page.bolt12Offer
      ? {
          method: PAYMENT_METHODS.bolt12,
          value: page.bolt12Bip353Address
            ? formatBip353Display(page.bolt12Bip353Address)
            : page.bolt12Offer,
        }
      : null,
    page.silentPaymentAddress
      ? { method: PAYMENT_METHODS.silent, value: page.silentPaymentAddress }
      : null,
    page.bip47PaymentCode
      ? {
          method: PAYMENT_METHODS.bip47,
          value: page.bip47Paynym
            ? `${page.bip47Paynym}\n${page.bip47PaymentCode}`
            : page.bip47PaymentCode,
        }
      : null,
  ].filter((item): item is { method: (typeof PAYMENT_METHODS)["lightning"]; value: string } =>
    Boolean(item)
  );

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-2">
          <Button nativeButton={false} variant="ghost" size="sm" render={<Link href="/admin" />}>
            All pages
          </Button>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-medium tracking-tight">{page.title}</h2>
            {(() => {
              const label = adminAvailabilityLabel(page);
              if (label === "deactivated") {
                return <Badge variant="destructive">Deactivated</Badge>;
              }
              if (label === "expired") {
                return <Badge variant="outline">Expired</Badge>;
              }
              return <Badge variant="secondary">Active</Badge>;
            })()}
          </div>
          <p className="font-mono text-sm text-muted-foreground">
            /{page.publicCode}/{page.slug}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            nativeButton={false}
            variant="outline"
            className="h-11"
            render={
              <a
                href={`/${page.publicCode}/${page.slug}`}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          >
            View public page
          </Button>
          <AdminModerationActions pageId={page.id} status={page.status} />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Page</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-1">
            <p className="text-xs font-medium text-muted-foreground uppercase">Introduction</p>
            <p className="whitespace-pre-wrap text-sm">{page.intro}</p>
          </div>
          {page.links.length > 0 ? (
            <div className="grid gap-2">
              <p className="text-xs font-medium text-muted-foreground uppercase">Creator links</p>
              <ul className="grid gap-3">
                {page.links.map((link) => {
                  const verification = findVerificationForUrl(
                    linkVerifications,
                    link.url
                  );
                  const isVerified = verification?.status === "verified";
                  const verifiedAt = verification?.verifiedAt ?? null;
                  const lastCheckedAt = verification?.lastCheckedAt ?? null;
                  const methodLabel = verification
                    ? verificationMethodLabel(verification)
                    : "";
                  return (
                    <li key={`${link.label}-${link.url}`} className="grid gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-fit text-sm font-medium text-primary underline-offset-4 hover:underline"
                        >
                          {link.label}
                        </a>
                        <Badge variant={isVerified ? "secondary" : "outline"}>
                          {isVerified ? "Verified" : "Unverified"}
                        </Badge>
                      </div>
                      <p className="break-all font-mono text-xs text-muted-foreground">
                        {link.url}
                      </p>
                      {isVerified && verifiedAt ? (
                        <p className="text-xs text-muted-foreground">
                          Verified on {formatLifecycleDate(verifiedAt)}
                          {methodLabel ? ` · ${methodLabel}` : ""}
                          {lastCheckedAt
                            ? ` · Last checked ${formatLifecycleDate(lastCheckedAt)}`
                            : ""}
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
          <Separator />
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Created</dt>
              <dd>{formatModerationDate(page.createdAt)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Last updated</dt>
              <dd>{formatModerationDate(page.updatedAt)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Payment details confirmed</dt>
              <dd>
                {page.paymentDetailsConfirmedAt
                  ? formatLifecycleDate(page.paymentDetailsConfirmedAt)
                  : "Not recorded"}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Confirmation due</dt>
              <dd>
                {page.confirmationDueAt
                  ? formatLifecycleDate(page.confirmationDueAt)
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Permanent deletion</dt>
              <dd>
                {page.deleteAfterAt ? formatLifecycleDate(page.deleteAfterAt) : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Terms version</dt>
              <dd>
                {page.termsVersion ? (
                  <span className="inline-flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span>{page.termsVersion}</span>
                    <a
                      href={termsPath(page.termsVersion)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-primary underline-offset-4 hover:underline"
                    >
                      View Terms of service
                    </a>
                  </span>
                ) : (
                  "Not recorded"
                )}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Privacy version</dt>
              <dd>
                {page.privacyVersion ? (
                  <span className="inline-flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span>{page.privacyVersion}</span>
                    <a
                      href={privacyPath(page.privacyVersion)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-primary underline-offset-4 hover:underline"
                    >
                      View Privacy policy
                    </a>
                  </span>
                ) : (
                  "Not recorded"
                )}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Accepted</dt>
              <dd>
                {page.termsAcceptedAt
                  ? formatLifecycleDate(page.termsAcceptedAt)
                  : "Not recorded"}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Bitcoin payment methods</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          {payments.map((item) => (
            <div key={item.method.id} className="grid gap-1">
              <p className="text-sm font-medium">{item.method.name}</p>
              <p className="whitespace-pre-wrap break-all font-mono text-xs text-muted-foreground">
                {item.value}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Reports</CardTitle>
        </CardHeader>
        <CardContent>
          {reports.length === 0 ? (
            <p className="text-sm text-muted-foreground">No reports for this page yet.</p>
          ) : (
            <ul className="grid gap-4">
              {reports.map((report) => (
                <li key={report.id} className="grid gap-2 border-b border-border pb-4 last:border-b-0 last:pb-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        report.status === "open"
                          ? "destructive"
                          : report.status === "reviewing"
                            ? "outline"
                            : "secondary"
                      }
                    >
                      {REPORT_STATUS_LABELS[report.status]}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {formatModerationDate(report.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm font-medium">{REPORT_REASON_LABELS[report.reason]}</p>
                  <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                    {report.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-sm">
                    <Link
                      href={`/admin/reports/${report.id}`}
                      className="font-medium text-primary underline-offset-4 hover:underline"
                    >
                      Review report
                    </Link>
                    <span className="break-all font-mono text-xs text-muted-foreground">
                      {report.id}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Moderation history</CardTitle>
        </CardHeader>
        <CardContent>
          {page.events.length === 0 ? (
            <p className="text-sm text-muted-foreground">No moderation actions yet.</p>
          ) : (
            <ul className="grid gap-2 text-sm">
              {page.events.map((event) => (
                <li key={event.id}>{formatModerationHistoryLine(event)}</li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
