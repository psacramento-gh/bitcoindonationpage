"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AdminStatusFilter } from "@/lib/types";
import { cn } from "@/lib/utils";

const FILTERS: { id: AdminStatusFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "expired", label: "Expired" },
  { id: "deactivated", label: "Deactivated" },
];

function adminListHref(query: string, status: AdminStatusFilter) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (status !== "all") params.set("status", status);
  const search = params.toString();
  return search ? `/admin?${search}` : "/admin";
}

export function AdminPageFilters({
  query,
  status,
}: {
  query: string;
  status: AdminStatusFilter;
}) {
  return (
    <div className="grid gap-4">
      <form className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end" action="/admin">
        <div className="grid gap-2">
          <Label htmlFor="admin-search">Search</Label>
          <Input
            id="admin-search"
            name="q"
            defaultValue={query}
            placeholder="Slug, title, or payment information"
            className="h-11"
          />
        </div>
        {status !== "all" ? <input type="hidden" name="status" value={status} /> : null}
        <Button type="submit" className="h-11">
          Search
        </Button>
      </form>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const active = filter.id === status;
          return (
            <Button
              key={filter.id}
              nativeButton={false}
              variant={active ? "default" : "outline"}
              size="sm"
              render={<Link href={adminListHref(query, filter.id)} />}
              className={cn(active && "pointer-events-none")}
            >
              {filter.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
