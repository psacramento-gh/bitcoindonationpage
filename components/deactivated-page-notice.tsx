import { PAGE_TITLE_CLASS } from "@/components/site-chrome";
import { APP_NAME } from "@/lib/constants";

export function DeactivatedPageNotice() {
  return (
    <div className="grid gap-3">
      <h1 className={PAGE_TITLE_CLASS}>Page unavailable</h1>
      <p className="text-muted-foreground">This page has been deactivated by {APP_NAME}.</p>
    </div>
  );
}
