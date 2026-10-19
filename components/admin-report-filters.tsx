"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { AdminReportStatusFilter } from "@/lib/types";
import { REPORT_STATUSES, REPORT_STATUS_LABELS } from "@/lib/reports";
import { cn } from "@/lib/utils";

const selectClassName = cn(
  "h-11 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none",
  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
  "dark:bg-input/30"
);

export function AdminReportFilters({ status }: { status: AdminReportStatusFilter }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function onStatusChange(next: string) {
    const params = new URLSearchParams();
    if (next && next !== "all") params.set("status", next);
    const query = params.toString();
    startTransition(() => {
      router.push(query ? `/admin/reports?${query}` : "/admin/reports");
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label htmlFor="report-status-filter" className="text-sm text-muted-foreground">
        Status
      </label>
      <select
        id="report-status-filter"
        value={status}
        disabled={pending}
        onChange={(event) => onStatusChange(event.target.value)}
        className={selectClassName}
      >
        <option value="all">All</option>
        {REPORT_STATUSES.map((value) => (
          <option key={value} value={value}>
            {REPORT_STATUS_LABELS[value]}
          </option>
        ))}
      </select>
    </div>
  );
}
