import { VisitPageSkeleton } from "@/components/route-loading";

export default function Loading() {
  return (
    <div className="grid gap-4">
      <VisitPageSkeleton />
      <div className="h-4 w-full max-w-xl animate-pulse rounded-md bg-muted" aria-hidden />
    </div>
  );
}
