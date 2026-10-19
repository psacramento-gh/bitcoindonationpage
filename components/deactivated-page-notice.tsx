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
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Report this page
          </a>
        </p>
      ) : null}
    </div>
  );
}
