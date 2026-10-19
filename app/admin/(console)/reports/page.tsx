import type { Metadata } from "next";
import { AdminReportFilters } from "@/components/admin-report-filters";
import { AdminReportsTable } from "@/components/admin-reports-table";
import { PAGE_TITLE_CLASS } from "@/components/site-chrome";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { requireAdminSession } from "@/lib/admin-session";
import { listPageReportsForAdmin } from "@/lib/db/queries";
import { isReportStatus } from "@/lib/reports";
import type { AdminReportStatusFilter } from "@/lib/types";

export const metadata: Metadata = {
  title: "Reports",
  robots: { index: false, follow: false },
};

type Props = {
  searchParams: Promise<{ status?: string }>;
};

function parseStatus(value: string | undefined): AdminReportStatusFilter {
  if (value && isReportStatus(value)) return value;
  return "all";
}

export default async function AdminReportsPage({ searchParams }: Props) {
  await requireAdminSession();
  const params = await searchParams;
  const status = parseStatus(params.status);
  const reports = await listPageReportsForAdmin({ status });

  return (
    <div className="grid gap-6">
      <h1 className={PAGE_TITLE_CLASS}>Reports</h1>
      <AdminReportFilters status={status} />
      {reports.length === 0 ? (
        <Alert>
          <AlertTitle>
            {status !== "all" ? "No matching reports" : "No reports yet"}
          </AlertTitle>
          <AlertDescription>
            {status !== "all"
              ? "Try a different status filter."
              : "Reports submitted from public donation pages will appear here."}
          </AlertDescription>
        </Alert>
      ) : (
        <AdminReportsTable reports={reports} />
      )}
    </div>
  );
}
