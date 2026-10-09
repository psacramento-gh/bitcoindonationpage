import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeactivatedPageNotice } from "@/components/deactivated-page-notice";
import { DonationPageView } from "@/components/donation-page-view";
import { getPageBySlug } from "@/lib/db/queries";
import { embedVisibilityFromSearchParams } from "@/lib/embed/visibility";
import { isPageDeactivated } from "@/lib/moderation";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPageBySlug(slug);
  return {
    title: page?.title ?? "Donation embed",
    robots: { index: false, follow: false },
  };
}

export default async function DonationEmbedPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const page = await getPageBySlug(slug);
  if (!page) notFound();
  if (isPageDeactivated(page.status)) {
    return <DeactivatedPageNotice />;
  }
  const visibility = embedVisibilityFromSearchParams(await searchParams);
  return (
    <DonationPageView
      variant="embed"
      page={page}
      hallmarkIdentity={page.hallmarkIdentity}
      visibility={visibility}
      viewFullPageUrl={`/${page.slug}`}
    />
  );
}
