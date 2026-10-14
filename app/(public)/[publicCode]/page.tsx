import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getPageByLegacySlug } from "@/lib/db/queries";
import { donationPageDocumentTitle } from "@/lib/moderation";
import { publicPagePath } from "@/lib/page-urls";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ publicCode: string }>;
};

/** Legacy root-level `/{slug}` URLs redirect to `/{publicCode}/{currentSlug}`. */
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: donationPageDocumentTitle(null),
    robots: { index: false, follow: false },
  };
}

export default async function LegacySlugRedirect({ params }: Props) {
  const { publicCode: legacySlug } = await params;
  const page = await getPageByLegacySlug(legacySlug);
  if (!page) notFound();
  redirect(publicPagePath(page.publicCode, page.slug));
}
