import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getPageByLegacySlug } from "@/lib/db/queries";
import { donationPageDocumentTitle } from "@/lib/moderation";
import { publicEmbedPath } from "@/lib/page-urls";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ publicCode: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Legacy `/{slug}/embed` redirects to `/{publicCode}/{slug}/embed`. */
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: donationPageDocumentTitle(null),
    robots: { index: false, follow: false },
  };
}

export default async function LegacyEmbedRedirect({ params, searchParams }: Props) {
  const { publicCode: legacySlug } = await params;
  const page = await getPageByLegacySlug(legacySlug);
  if (!page) notFound();
  const query = await searchParams;
  const target = publicEmbedPath(page.publicCode, page.slug);
  const paramsOut = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (typeof value === "string") paramsOut.set(key, value);
    else if (Array.isArray(value) && value[0]) paramsOut.set(key, value[0]);
  }
  const qs = paramsOut.toString();
  redirect(qs ? `${target}?${qs}` : target);
}
