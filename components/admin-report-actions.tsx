"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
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
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { MODERATION_REASON_LABELS } from "@/lib/moderation";
import {
  REPORT_STATUSES,
  REPORT_STATUS_LABELS,
  type ReportStatus,
} from "@/lib/reports";
import { cn } from "@/lib/utils";

const selectClassName = cn(
  "h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none",
  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
  "dark:bg-input/30"
);

export function AdminReportActions({
  reportId,
  status,
  pageStatus,
}: {
  reportId: string;
  status: ReportStatus;
  pageStatus: "active" | "deactivated";
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [nextStatus, setNextStatus] = useState<ReportStatus>(status);
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [moderationReason, setModerationReason] = useState("");

  async function patch(body: Record<string, unknown>, successMessage: string) {
    setPending(true);
    try {
      const response = await fetch(`/api/admin/reports/${reportId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        toast.error(data.error || "Unable to update this report.");
        return;
      }
      toast.success(successMessage);
      setDeactivateOpen(false);
      router.refresh();
    } catch {
      toast.error("Unable to update this report.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-2 sm:max-w-sm">
        <Label htmlFor="report-status">Report status</Label>
        <select
          id="report-status"
          value={nextStatus}
          onChange={(event) => setNextStatus(event.target.value as ReportStatus)}
          className={selectClassName}
          disabled={pending}
        >
          {REPORT_STATUSES.map((value) => (
            <option key={value} value={value}>
              {REPORT_STATUS_LABELS[value]}
            </option>
          ))}
        </select>
        <Button
          type="button"
          variant="outline"
          className="h-11"
          disabled={pending || nextStatus === status}
          onClick={() => patch({ status: nextStatus }, "Report status updated")}
        >
          {pending ? "Saving…" : "Update status"}
        </Button>
      </div>

      {pageStatus === "active" ? (
        <AlertDialog open={deactivateOpen} onOpenChange={setDeactivateOpen}>
          <AlertDialogTrigger
            render={
              <Button variant="destructive" className="h-11 w-fit" disabled={pending} />
            }
          >
            Deactivate page and mark actioned
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Deactivate this page?</AlertDialogTitle>
              <AlertDialogDescription>
                Visitors will see the unavailable notice instead of payment details. The report
                will be marked actioned. The creator cannot undo this with their Edit Key.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="grid gap-2">
              <Label htmlFor="report-moderation-reason">Internal reason (optional)</Label>
              <select
                id="report-moderation-reason"
                value={moderationReason}
                onChange={(event) => setModerationReason(event.target.value)}
                className={selectClassName}
              >
                <option value="">No reason</option>
                {MODERATION_REASON_LABELS.map((label) => (
                  <option key={label} value={label}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                disabled={pending}
                onClick={() =>
                  patch(
                    {
                      deactivatePage: true,
                      moderationReason: moderationReason || undefined,
                    },
                    "Page deactivated"
                  )
                }
              >
                {pending ? "Deactivating…" : "Deactivate page"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : (
        <p className="text-sm text-muted-foreground">This page is already deactivated.</p>
      )}
    </div>
  );
}
