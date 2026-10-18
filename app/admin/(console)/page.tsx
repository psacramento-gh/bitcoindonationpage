import type { Metadata } from "next";
import { AdminPageFilters } from "@/components/admin-page-filters";
import { AdminPagesTable } from "@/components/admin-pages-table";
import { PAGE_TITLE_CLASS } from "@/components/site-chrome";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { requireAdminSession } from "@/lib/admin-session";
import { listPagesForAdmin } from "@/lib/db/queries";
import type { AdminStatusFilter } from "@/lib/types";

export const metadata: Metadata = {
  title: "Donation pages",
  robots: { index: false, follow: false },
};

type Props = {
  searchParams: Promise<{ q?: string; status?: string }>;
};

function parseStatus(value: string | undefined): AdminStatusFilter {
  if (value === "active" || value === "deactivated" || value === "expired") {
    return value;
  }
  return "all";
}

export default async function AdminDashboardPage({ searchParams }: Props) {
  await requireAdminSession();
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const status = parseStatus(params.status);
  const pages = await listPagesForAdmin({ q: query, status });

  return (
    <div className="grid gap-6">
      <h1 className={PAGE_TITLE_CLASS}>Donation pages</h1>
      <AdminPageFilters query={query} status={status} />
      {pages.length === 0 ? (
        <Alert>
          <AlertTitle>{query || status !== "all" ? "No matching pages" : "No pages yet"}</AlertTitle>
          <AlertDescription>
            {query || status !== "all"
              ? "Try a different slug, title, payment identifier, or status filter."
              : "Donation pages created on this site will appear here."}
          </AlertDescription>
        </Alert>
      ) : (
        <AdminPagesTable pages={pages} />
      )}
    </div>
  );
}
