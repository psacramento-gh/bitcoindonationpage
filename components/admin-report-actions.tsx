"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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
import { nativeSelectClassName } from "@/lib/native-select";
import {
  REPORT_STATUSES,
  REPORT_STATUS_LABELS,
  type ReportStatus,
} from "@/lib/reports";
import type { PageStatus } from "@/lib/types";

export function AdminReportActions({
  reportId,
  status,
  pageStatus,
}: {
  reportId: string;
  status: ReportStatus;
  pageStatus: PageStatus | "deleted";
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [nextStatus, setNextStatus] = useState<ReportStatus>(status);
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [moderationReason, setModerationReason] = useState("");

  useEffect(() => {
    setNextStatus(status);
  }, [status]);

  async function patch(body: Record<string, unknown>, successMessage: string) {
    setPending(true);
    try {
      const response = await fetch(`/api/admin/reports/${reportId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json()) as {
        error?: string;
        status?: ReportStatus;
      };
      if (!response.ok) {
        toast.error(data.error || "Unable to update this report.");
        return;
      }
      if (data.status) {
        setNextStatus(data.status);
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
          className={nativeSelectClassName}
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

      {pageStatus === "deleted" ? (
        <p className="text-sm text-muted-foreground">
          This page has been deleted. The report snapshot is retained for review.
        </p>
      ) : pageStatus === "active" ? (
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
                className={nativeSelectClassName}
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
