import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatModerationDate } from "@/lib/moderation";
import type { AdminPageSummary } from "@/lib/types";

export function AdminPagesTable({ pages }: { pages: AdminPageSummary[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Slug</TableHead>
          <TableHead>Title</TableHead>
          <TableHead>Created</TableHead>
          <TableHead>Updated</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {pages.map((page) => (
          <TableRow key={page.id}>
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
              <Badge variant={page.status === "deactivated" ? "destructive" : "secondary"}>
                {page.status === "deactivated" ? "Deactivated" : "Active"}
              </Badge>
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
        ))}
      </TableBody>
    </Table>
  );
}
