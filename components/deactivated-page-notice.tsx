import { FlagIcon } from "lucide-react";
import { PAGE_TITLE_CLASS } from "@/components/site-chrome";
import { APP_NAME } from "@/lib/constants";

export function DeactivatedPageNotice({ reportPageHref }: { reportPageHref?: string }) {
  return (
    <div className="grid gap-3">
      <h1 className={PAGE_TITLE_CLASS}>Page unavailable</h1>
      <p className="text-muted-foreground">This page has been deactivated by {APP_NAME}.</p>
      {reportPageHref ? (
        <p>
          <a
            href={reportPageHref}
            className="inline-flex h-7 items-center gap-1 rounded-lg px-2 -mx-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <FlagIcon className="size-3.5" aria-hidden="true" />
            Report this page
          </a>
        </p>
      ) : null}
    </div>
  );
}
