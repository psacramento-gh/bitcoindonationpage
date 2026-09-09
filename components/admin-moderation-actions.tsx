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
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);

  async function deactivate() {
    setPending(true);
    try {
      const response = await fetch(`/api/admin/pages/${pageId}/deactivate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: reason || undefined }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        toast.error(data.error || "Unable to deactivate this page.");
        return;
      }
      toast.success("Page deactivated");
      setReason("");
      router.refresh();
    } catch {
      toast.error("Unable to deactivate this page.");
    } finally {
      setPending(false);
    }
  }

  async function reactivate() {
    setPending(true);
    try {
      const response = await fetch(`/api/admin/pages/${pageId}/reactivate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        toast.error(data.error || "Unable to reactivate this page.");
        return;
      }
      toast.success("Page reactivated");
      router.refresh();
    } catch {
      toast.error("Unable to reactivate this page.");
    } finally {
      setPending(false);
    }
  }

  if (status === "deactivated") {
    return (
      <AlertDialog>
        <AlertDialogTrigger render={<Button className="h-11" disabled={pending} />}>
          Reactivate page
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reactivate this page?</AlertDialogTitle>
            <AlertDialogDescription>
              The existing page content and Edit Key stay the same. Visitors will see the
              page again. Only you can do this — the creator cannot restore it by editing.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={reactivate} disabled={pending}>
              {pending ? "Reactivating…" : "Reactivate page"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={<Button variant="destructive" className="h-11" disabled={pending} />}
      >
        Deactivate page
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Deactivate this page?</AlertDialogTitle>
          <AlertDialogDescription>
            The page stays in the database and keeps its slug. Visitors will no longer see
            its content or payment information. The creator cannot undo this with their
            Edit Key.
          </AlertDialogDescription>
        </AlertDialogHeader>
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
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={deactivate}
            disabled={pending}
          >
            {pending ? "Deactivating…" : "Deactivate page"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
