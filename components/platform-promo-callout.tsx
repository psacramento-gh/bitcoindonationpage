import Link from "next/link";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/lib/constants";

/** Compact platform attribution for live public donation pages. */
export function PlatformPromoCallout() {
  return (
    <aside
      className="flex flex-col gap-3 rounded-lg bg-muted/60 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
      aria-label={`Powered by ${APP_NAME}`}
    >
      <div className="min-w-0 grid gap-0.5">
        <Link
          href="/"
          className="text-sm font-medium text-foreground hover:underline underline-offset-4"
        >
          Powered by {APP_NAME}
        </Link>
        <p className="text-xs text-muted-foreground">
          Free & open source · Privacy-first · No platform fees · Direct to your
          wallet
        </p>
      </div>
      <Button
        nativeButton={false}
        render={<Link href="/" />}
        variant="outline"
        size="sm"
        className="h-8 shrink-0 self-start px-3 sm:self-center"
      >
        Create your own →
      </Button>
    </aside>
  );
}
