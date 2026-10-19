import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { DeactivatedPageNotice } from "@/components/deactivated-page-notice";
import { DonationPageView } from "@/components/donation-page-view";
import { ExpiredPageNotice } from "@/components/expired-page-notice";
import { SHELL_INNER_CLASS } from "@/components/site-chrome";
import { APP_NAME } from "@/lib/constants";
import {
  getPageByPublicCode,
  listLinkVerificationsForPage,
} from "@/lib/db/queries";
import {
  donationPageDocumentTitle,
  isPageDeactivated,
  unavailableDonationPageDocumentTitle,
} from "@/lib/moderation";
import {
  isPagePastDeletionDeadline,
  isPagePubliclyAvailable,
} from "@/lib/page-lifecycle";
import { publicPagePath } from "@/lib/page-urls";
import { publicPageUrl } from "@/lib/http";
import { publicPageMetadata } from "@/lib/site-metadata";
import { isValidPublicCodeFormat } from "@/lib/slugs";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ publicCode: string; slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { publicCode } = await params;
  if (!isValidPublicCodeFormat(publicCode)) {
    return {
      title: donationPageDocumentTitle(null),
      robots: { index: false, follow: false },
    };
  }
  const page = await getPageByPublicCode(publicCode);
  if (!page || isPagePastDeletionDeadline(page)) {
    return {
      title: donationPageDocumentTitle(null),
      robots: { index: false, follow: false },
    };
  }
  if (isPageDeactivated(page.status) || !isPagePubliclyAvailable(page)) {
    return {
      title: unavailableDonationPageDocumentTitle(),
      robots: { index: false, follow: false },
    };
  }
  return publicPageMetadata({
    title: page.title,
    description: page.intro.slice(0, 160),
    pathname: publicPagePath(page.publicCode, page.slug),
    robots: { index: false, follow: false },
  });
}

export default async function PublicDonationPage({ params }: Props) {
  const { publicCode, slug } = await params;
  if (!isValidPublicCodeFormat(publicCode)) notFound();
  const page = await getPageByPublicCode(publicCode);
  if (!page) notFound();
  if (isPagePastDeletionDeadline(page)) notFound();
  if (slug !== page.slug) {
    redirect(publicPagePath(page.publicCode, page.slug));
  }
  const reportPageHref = `/report?code=${page.publicCode}`;
  if (isPageDeactivated(page.status)) {
    return (
      <div className={SHELL_INNER_CLASS}>
        <DeactivatedPageNotice reportPageHref={reportPageHref} />
      </div>
    );
  }
  if (!isPagePubliclyAvailable(page)) {
    return (
      <div className={SHELL_INNER_CLASS}>
        <ExpiredPageNotice reportPageHref={reportPageHref} />
      </div>
    );
  }
  const sharePageUrl = publicPageUrl(page.publicCode, page.slug);
  const linkVerifications = await listLinkVerificationsForPage(page.id);
  return (
    <div className={SHELL_INNER_CLASS}>
      <div className="grid gap-8">
        <DonationPageView
          page={page}
          sharePageUrl={sharePageUrl}
          reportPageHref={reportPageHref}
          linkVerifications={linkVerifications}
          footerNote={
            <p className="text-xs text-muted-foreground">
              {APP_NAME} does not process, track, or confirm payments.
            </p>
          }
        />
      </div>
    </div>
  );
}
