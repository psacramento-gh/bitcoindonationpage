"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatModerationDate } from "@/lib/moderation";
import {
  REPORT_REASON_LABELS,
  REPORT_STATUS_LABELS,
  type ReportStatus,
} from "@/lib/reports";
import type { AdminPageReportSummary } from "@/lib/types";

function statusBadge(status: ReportStatus) {
  if (status === "open") return <Badge variant="destructive">Open</Badge>;
  if (status === "reviewing") return <Badge variant="outline">Reviewing</Badge>;
  if (status === "actioned") return <Badge variant="secondary">Actioned</Badge>;
  return <Badge variant="secondary">{REPORT_STATUS_LABELS[status]}</Badge>;
}

export function AdminReportsTable({ reports }: { reports: AdminPageReportSummary[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Submitted</TableHead>
          <TableHead>Page</TableHead>
          <TableHead>Reason</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right"> </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {reports.map((report) => (
          <TableRow key={report.id}>
            <TableCell className="whitespace-nowrap text-sm">
              {formatModerationDate(report.createdAt)}
            </TableCell>
            <TableCell className="max-w-56">
              <div className="grid gap-0.5">
                <span className="truncate text-sm font-medium">{report.pageTitle}</span>
                <span className="truncate font-mono text-xs text-muted-foreground">
                  /{report.publicCode}/{report.slug}
                </span>
              </div>
            </TableCell>
            <TableCell className="max-w-64 text-sm">
              <span className="line-clamp-2">{REPORT_REASON_LABELS[report.reason]}</span>
            </TableCell>
            <TableCell>{statusBadge(report.status)}</TableCell>
            <TableCell className="text-right">
              <Link
                href={`/admin/reports/${report.id}`}
                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                Review
              </Link>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
