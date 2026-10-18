import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { DeactivatedPageNotice } from "@/components/deactivated-page-notice";
import { DonationPageView } from "@/components/donation-page-view";
import { ExpiredPageNotice } from "@/components/expired-page-notice";
import { getPageByPublicCode } from "@/lib/db/queries";
import { embedVisibilityFromSearchParams } from "@/lib/embed/visibility";
import {
  donationPageDocumentTitle,
  isPageDeactivated,
  unavailableDonationPageDocumentTitle,
} from "@/lib/moderation";
import {
  isPagePastDeletionDeadline,
  isPagePubliclyAvailable,
} from "@/lib/page-lifecycle";
import { publicEmbedPath, publicPagePath } from "@/lib/page-urls";
import { isValidPublicCodeFormat } from "@/lib/slugs";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ publicCode: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { publicCode } = await params;
  if (!isValidPublicCodeFormat(publicCode)) {
    return { title: donationPageDocumentTitle(null), robots: { index: false, follow: false } };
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
  return {
    title: page.title,
    robots: { index: false, follow: false },
  };
}

export default async function DonationEmbedPage({ params, searchParams }: Props) {
  const { publicCode, slug } = await params;
  if (!isValidPublicCodeFormat(publicCode)) notFound();
  const page = await getPageByPublicCode(publicCode);
  if (!page) notFound();
  if (isPagePastDeletionDeadline(page)) notFound();
  const query = await searchParams;
  if (slug !== page.slug) {
    const target = publicEmbedPath(page.publicCode, page.slug);
    const paramsOut = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (typeof value === "string") paramsOut.set(key, value);
      else if (Array.isArray(value) && value[0]) paramsOut.set(key, value[0]);
    }
    const qs = paramsOut.toString();
    redirect(qs ? `${target}?${qs}` : target);
  }
  if (isPageDeactivated(page.status)) {
    return <DeactivatedPageNotice />;
  }
  if (!isPagePubliclyAvailable(page)) {
    return <ExpiredPageNotice />;
  }
  const visibility = embedVisibilityFromSearchParams(query);
  return (
    <DonationPageView
      variant="embed"
      page={page}
      visibility={visibility}
      viewFullPageUrl={publicPagePath(page.publicCode, page.slug)}
    />
  );
}
