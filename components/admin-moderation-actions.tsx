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
import type { PageStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const selectClassName = cn(
  "h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none",
  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
  "dark:bg-input/30"
);

export function AdminModerationActions({
  pageId,
  status,
}: {
  pageId: string;
  status: PageStatus;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);
  const deactivated = status === "deactivated";

  async function run(action: "deactivate" | "reactivate") {
    setPending(true);
    try {
      const response = await fetch(`/api/admin/pages/${pageId}/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body:
          action === "deactivate"
            ? JSON.stringify({ reason: reason || undefined })
            : undefined,
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        toast.error(
          data.error ||
            (action === "deactivate"
              ? "Unable to deactivate this page."
              : "Unable to reactivate this page.")
        );
        return;
      }
      toast.success(action === "deactivate" ? "Page deactivated" : "Page reactivated");
      setReason("");
      setOpen(false);
      router.refresh();
    } catch {
      toast.error(
        action === "deactivate"
          ? "Unable to deactivate this page."
          : "Unable to reactivate this page."
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <AlertDialog key={status} open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={
          <Button
            variant={deactivated ? "default" : "destructive"}
            className="h-11"
            disabled={pending}
          />
        }
      >
        {deactivated ? "Reactivate page" : "Deactivate page"}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {deactivated ? "Reactivate this page?" : "Deactivate this page?"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {deactivated
              ? "The existing page content and Edit Key stay the same. Visitors will see the page again. Only you can do this — the creator cannot restore it by editing."
              : "The page stays in the database and keeps its slug. Visitors will no longer see its content or payment information. The creator cannot undo this with their Edit Key."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {deactivated ? null : (
          <div className="grid gap-2">
            <Label htmlFor="moderation-reason">Internal reason (optional)</Label>
            <select
              id="moderation-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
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
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant={deactivated ? "default" : "destructive"}
            onClick={() => run(deactivated ? "reactivate" : "deactivate")}
            disabled={pending}
          >
            {pending
              ? deactivated
                ? "Reactivating…"
                : "Deactivating…"
              : deactivated
                ? "Reactivate page"
                : "Deactivate page"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
