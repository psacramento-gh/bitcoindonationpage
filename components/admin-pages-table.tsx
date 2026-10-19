"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatModerationDate } from "@/lib/moderation";
import { adminAvailabilityLabel } from "@/lib/page-lifecycle";
import type { AdminPageSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

function statusBadge(page: AdminPageSummary) {
  const label = adminAvailabilityLabel(page);
  if (label === "deactivated") {
    return <Badge variant="destructive">Deactivated</Badge>;
  }
  if (label === "expired") {
    return <Badge variant="outline">Expired</Badge>;
  }
  return <Badge variant="secondary">Active</Badge>;
}

function reportsBadge(count: number) {
  if (count <= 0) return null;
  return (
    <Badge variant="destructive">
      {count === 1 ? "1 report" : `${count} reports`}
    </Badge>
  );
}

export function AdminPagesTable({ pages }: { pages: AdminPageSummary[] }) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [pending, setPending] = useState(false);

  const visibleIds = pages.map((page) => page.id);
  const selectedVisibleIds = visibleIds.filter((id) => selectedIds.has(id));
  const selectedCount = selectedVisibleIds.length;
  const allVisibleSelected =
    visibleIds.length > 0 && selectedCount === visibleIds.length;
  const someVisibleSelected = selectedCount > 0 && selectedCount < visibleIds.length;

  function toggleRow(id: string, checked: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function toggleAllVisible(checked: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const id of visibleIds) {
        if (checked) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }

  function clearSelection() {
    setSelectedIds(new Set());
  }

  async function runBulk(action: "activate" | "deactivate") {
    const ids = selectedVisibleIds;
    if (ids.length === 0) return;
    setPending(true);
    try {
      const response = await fetch("/api/admin/pages/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ids }),
      });
      const data = (await response.json()) as {
        error?: string;
        updatedIds?: string[];
      };
      if (!response.ok) {
        toast.error(data.error || "Unable to update the selected pages.");
        return;
      }
      const count = data.updatedIds?.length ?? 0;
      toast.success(
        action === "deactivate"
          ? count === 1
            ? "1 page deactivated"
            : `${count} pages deactivated`
          : count === 1
            ? "1 page activated"
            : `${count} pages activated`
      );
      clearSelection();
      router.refresh();
    } catch {
      toast.error("Unable to update the selected pages.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-3">
      {/* Always reserve the bar height so selecting a row does not shift the table. */}
      <div
        className={cn(
          "flex flex-wrap items-center gap-3 text-sm",
          selectedCount === 0 && "invisible pointer-events-none"
        )}
        aria-hidden={selectedCount === 0}
      >
        <span className="text-muted-foreground">
          {selectedCount === 1 ? "1 page selected" : `${selectedCount} pages selected`}
        </span>
        <Button size="sm" onClick={() => runBulk("activate")} disabled={pending || selectedCount === 0}>
          Activate
        </Button>
        <Button
          size="sm"
          variant="destructive"
          onClick={() => runBulk("deactivate")}
          disabled={pending || selectedCount === 0}
        >
          Deactivate
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={clearSelection}
          disabled={pending || selectedCount === 0}
        >
          Clear selection
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">
              <Checkbox
                checked={allVisibleSelected}
                indeterminate={someVisibleSelected}
                onCheckedChange={(checked) => toggleAllVisible(checked === true)}
                disabled={pending || visibleIds.length === 0}
                aria-label="Select all visible pages"
              />
            </TableHead>
            <TableHead>Slug</TableHead>
            <TableHead>Title</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Updated</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {pages.map((page) => {
            const selected = selectedIds.has(page.id);
            return (
              <TableRow key={page.id} data-state={selected ? "selected" : undefined}>
                <TableCell>
                  <Checkbox
                    checked={selected}
                    onCheckedChange={(checked) => toggleRow(page.id, checked === true)}
                    disabled={pending}
                    aria-label={`Select ${page.publicCode}/${page.slug}`}
                  />
                </TableCell>
                <TableCell className="font-mono text-xs">
                  {page.publicCode}/{page.slug}
                </TableCell>
                <TableCell className="max-w-56 truncate font-medium">{page.title}</TableCell>
                <TableCell className="text-muted-foreground">
                  {formatModerationDate(page.createdAt)}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatModerationDate(page.updatedAt)}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {statusBadge(page)}
                    {reportsBadge(page.openReportCount)}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button
                      nativeButton={false}
                      variant="outline"
                      size="sm"
                      render={
                        <a
                          href={`/${page.publicCode}/${page.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        />
                      }
                    >
                      View
                    </Button>
                    <Button
                      nativeButton={false}
                      size="sm"
                      render={<Link href={`/admin/pages/${page.id}`} />}
                    >
                      Inspect
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
