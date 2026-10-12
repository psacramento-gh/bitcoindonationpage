import { DonationPageSkeleton } from "@/components/route-loading";
import { SHELL_INNER_CLASS } from "@/components/site-chrome";

export default function Loading() {
  return (
    <div className={SHELL_INNER_CLASS}>
      <div className="grid gap-8">
        <DonationPageSkeleton />
        <div className="h-3 w-64 animate-pulse rounded-md bg-muted" aria-hidden />
      </div>
    </div>
  );
}
