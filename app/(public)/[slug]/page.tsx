import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeactivatedPageNotice } from "@/components/deactivated-page-notice";
import { DonationPageView } from "@/components/donation-page-view";
import { SHELL_INNER_CLASS } from "@/components/site-chrome";
import { getPageBySlug } from "@/lib/db/queries";
import { APP_NAME } from "@/lib/constants";
import { donationPageDocumentTitle, isPageDeactivated } from "@/lib/moderation";
import { publicPageMetadata } from "@/lib/site-metadata";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPageBySlug(slug);
  if (!page || isPageDeactivated(page.status)) {
    return {
      title: donationPageDocumentTitle(page),
      robots: { index: false, follow: false },
    };
  }
  return publicPageMetadata({
    title: page.title,
    description: page.intro.slice(0, 160),
    pathname: `/${slug}`,
    robots: { index: false, follow: false },
  });
}

export default async function PublicDonationPage({ params }: Props) {
  const { slug } = await params;
  const page = await getPageBySlug(slug);
  if (!page) notFound();
  if (isPageDeactivated(page.status)) {
    return (
      <div className={SHELL_INNER_CLASS}>
        <DeactivatedPageNotice />
      </div>
    );
  }
  return (
    <div className={SHELL_INNER_CLASS}>
      <div className="grid gap-8">
        <DonationPageView page={page} hallmarkIdentity={page.hallmarkIdentity} />
        <p className="text-xs text-muted-foreground">
          {APP_NAME} does not process, track, or confirm payments.
        </p>
      </div>
    </div>
  );
}
