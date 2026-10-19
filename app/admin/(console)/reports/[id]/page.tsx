import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminReportActions } from "@/components/admin-report-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdminSession } from "@/lib/admin-session";
import { getPageReportForAdmin } from "@/lib/db/queries";
import { formatModerationDate } from "@/lib/moderation";
import {
  REPORT_REASON_LABELS,
  REPORT_STATUS_LABELS,
} from "@/lib/reports";

export const metadata: Metadata = {
  title: "Review report",
  robots: { index: false, follow: false },
};

type Props = {
  params: Promise<{ id: string }>;
};

export default async function AdminReportDetailPage({ params }: Props) {
  await requireAdminSession();
  const { id } = await params;
  const report = await getPageReportForAdmin(id);
  if (!report) notFound();

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-2">
          <Button
            nativeButton={false}
            variant="ghost"
            size="sm"
            render={<Link href="/admin/reports" />}
          >
            All reports
          </Button>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-medium tracking-tight">Report</h2>
            <Badge variant="secondary">{REPORT_STATUS_LABELS[report.status]}</Badge>
          </div>
          <p className="break-all font-mono text-xs text-muted-foreground">{report.id}</p>
        </div>
        {report.pageStatus !== "deleted" && report.pageId ? (
          <div className="flex flex-wrap gap-2">
            <Button
              nativeButton={false}
              variant="outline"
              className="h-11"
              render={<Link href={`/admin/pages/${report.pageId}`} />}
            >
              Inspect page
            </Button>
            <Button
              nativeButton={false}
              variant="outline"
              className="h-11"
              render={
                <a
                  href={`/${report.publicCode}/${report.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              View public page
            </Button>
          </div>
        ) : (
          <Badge variant="secondary">Page deleted</Badge>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 text-sm">
          <dl className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Submitted</dt>
              <dd>{formatModerationDate(report.createdAt)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Updated</dt>
              <dd>{formatModerationDate(report.updatedAt)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-muted-foreground">Page</dt>
              <dd className="grid gap-0.5">
                <span className="font-medium">{report.pageTitle}</span>
                <span className="font-mono text-xs text-muted-foreground">
                  /{report.publicCode}/{report.slug}
                </span>
                {report.pageStatus === "deleted" ? (
                  <span className="text-xs text-muted-foreground">
                    Page deleted — showing report snapshot
                  </span>
                ) : null}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-muted-foreground">Reason</dt>
              <dd>{REPORT_REASON_LABELS[report.reason]}</dd>
            </div>
          </dl>
          <div className="grid gap-1">
            <p className="text-xs font-medium text-muted-foreground uppercase">Description</p>
            <p className="whitespace-pre-wrap">{report.description}</p>
          </div>
          {report.reporterEmail ? (
            <div className="grid gap-1">
              <p className="text-xs font-medium text-muted-foreground uppercase">Reporter email</p>
              <a
                href={`mailto:${report.reporterEmail}`}
                className="w-fit font-medium text-primary underline-offset-4 hover:underline"
              >
                {report.reporterEmail}
              </a>
            </div>
          ) : null}
          {report.identityProofUrl ? (
            <div className="grid gap-1">
              <p className="text-xs font-medium text-muted-foreground uppercase">
                Identity proof
              </p>
              <a
                href={report.identityProofUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="break-all font-medium text-primary underline-offset-4 hover:underline"
              >
                {report.identityProofUrl}
              </a>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <AdminReportActions
            reportId={report.id}
            status={report.status}
            pageStatus={report.pageStatus}
          />
        </CardContent>
      </Card>
    </div>
  );
}
