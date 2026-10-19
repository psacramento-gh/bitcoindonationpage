"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { nativeSelectClassName } from "@/lib/native-select";
import type { AdminReportStatusFilter } from "@/lib/types";
import { REPORT_STATUSES, REPORT_STATUS_LABELS } from "@/lib/reports";
import { cn } from "@/lib/utils";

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
        className={cn(nativeSelectClassName, "w-auto")}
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
