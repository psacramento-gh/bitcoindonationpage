import Link from "next/link";
import { DonationPageView } from "@/components/donation-page-view";
import { EXAMPLE_PAGE_SLUG } from "@/lib/constants";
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
    <section className="grid gap-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h2 className="text-sm font-medium text-muted-foreground">Example donation page</h2>
        <Link
          href={`/${EXAMPLE_PAGE_SLUG}`}
          className="w-fit text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          View full page
        </Link>
      </div>
      <DonationPageView page={page} hallmarkIdentity={page.hallmarkIdentity} headingLevel={2} />
    </section>
  );
}
