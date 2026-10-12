import { VisitPageSkeleton } from "@/components/route-loading";
import { SHELL_INNER_CLASS } from "@/components/site-chrome";

export default function Loading() {
  return (
    <div className={SHELL_INNER_CLASS}>
      <div className="grid gap-4">
        <VisitPageSkeleton />
        <div className="h-4 w-full max-w-xl animate-pulse rounded-md bg-muted" aria-hidden />
      </div>
    </div>
  );
}
