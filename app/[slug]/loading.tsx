import { DonationPageSkeleton } from "@/components/route-loading";

export default function Loading() {
  return (
    <div className="grid gap-8">
      <DonationPageSkeleton />
      <div className="h-3 w-64 animate-pulse rounded-md bg-muted" aria-hidden />
    </div>
  );
}
