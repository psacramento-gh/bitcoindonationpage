import Link from "next/link";
import { DonationPageView } from "@/components/donation-page-view";
import { APP_NAME, EXAMPLE_PAGE_SLUG } from "@/lib/constants";
import { getPageBySlug } from "@/lib/db/queries";
import { isPageDeactivated } from "@/lib/moderation";
import type { PublicPage } from "@/lib/types";

export async function ExampleDonationPage() {
  let page: PublicPage | null;
  try {
    page = await getPageBySlug(EXAMPLE_PAGE_SLUG);
  } catch (error) {
    console.error("Failed to load the example donation page", error);
    return null;
  }
  if (!page || isPageDeactivated(page.status)) return null;

  return (
    <section id="example" className="grid gap-6 scroll-mt-8">
      <div className="grid gap-3">
        <h2 className="text-2xl font-medium tracking-tight text-balance">
          One page for all the ways people can support you
        </h2>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          Give people one clean link instead of explaining different Bitcoin payment methods individually.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-background shadow-sm">
        <div className="flex items-center gap-3 border-b border-border bg-muted/50 px-3 py-2.5" aria-hidden="true">
          <div className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-foreground/15" />
            <span className="size-2.5 rounded-full bg-foreground/15" />
            <span className="size-2.5 rounded-full bg-foreground/15" />
          </div>
          <div className="min-w-0 flex-1 truncate rounded-md bg-background px-3 py-1 text-center text-xs text-muted-foreground">
            {APP_NAME.toLowerCase().replaceAll(" ", "")}.app/{EXAMPLE_PAGE_SLUG}
          </div>
        </div>
        <div className="max-h-[32rem] overflow-auto p-4 sm:p-6">
          <DonationPageView page={page} hallmarkIdentity={page.hallmarkIdentity} headingLevel="none" />
        </div>
      </div>

      <Link
        href={`/${EXAMPLE_PAGE_SLUG}`}
        className="w-fit text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        View live example →
      </Link>
    </section>
  );
}
