import Link from "next/link";
import { DonationPageView } from "@/components/donation-page-view";
import { APP_NAME, EXAMPLE_PAGE_SLUG } from "@/lib/constants";
import {
  getPageByLegacySlug,
  listLinkVerificationsForPage,
} from "@/lib/db/queries";
import {
  EXAMPLE_PAGE_PREVIEW,
  EXAMPLE_PAGE_PREVIEW_VERIFICATIONS,
} from "@/lib/example-page";
import type { LinkVerificationView } from "@/lib/link-verification/types";
import { isPagePubliclyAvailable } from "@/lib/page-lifecycle";
import { publicPagePath } from "@/lib/page-urls";
import type { PageContent } from "@/lib/types";

export async function ExampleDonationPage() {
  let page: PageContent & { paymentDetailsConfirmedAt?: Date | null } =
    EXAMPLE_PAGE_PREVIEW;
  let linkVerifications: LinkVerificationView[] =
    EXAMPLE_PAGE_PREVIEW_VERIFICATIONS;
  let liveHref: string | null = null;
  let addressBar = `${APP_NAME.toLowerCase().replaceAll(" ", "")}.org/${EXAMPLE_PAGE_SLUG}`;

  try {
    const live = await getPageByLegacySlug(EXAMPLE_PAGE_SLUG);
    if (live && isPagePubliclyAvailable(live)) {
      page = live;
      linkVerifications = await listLinkVerificationsForPage(live.id);
      liveHref = publicPagePath(live.publicCode, live.slug);
      addressBar = `${APP_NAME.toLowerCase().replaceAll(" ", "")}.org${liveHref}`;
    }
  } catch (error) {
    console.error("Failed to load the example donation page", error);
  }

  return (
    <section id="example" tabIndex={-1} className="grid gap-6 scroll-mt-16 outline-none">
      <div className="grid gap-3">
        <h2 className="text-2xl font-medium tracking-tight text-balance">
          See what your donation page could look like.
        </h2>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          A simple, shareable page that brings your Bitcoin payment methods together, making it easier for people to
          support your work.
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
            {addressBar}
          </div>
        </div>
        <div className="max-h-[28rem] overflow-auto p-4 sm:p-6">
          <DonationPageView
            page={page}
            headingLevel="none"
            linkVerifications={linkVerifications}
          />
        </div>
      </div>

      {liveHref ? (
        <Link
          href={liveHref}
          className="w-fit text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          View live example →
        </Link>
      ) : null}
    </section>
  );
}
