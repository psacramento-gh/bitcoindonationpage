import { ManagePageSkeleton } from "@/components/route-loading";
import { SHELL_INNER_CLASS } from "@/components/site-chrome";

export default function Loading() {
  return (
    <div className={SHELL_INNER_CLASS}>
      <ManagePageSkeleton />
    </div>
  );
}
