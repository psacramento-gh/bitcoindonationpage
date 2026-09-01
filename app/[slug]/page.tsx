import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DonationPageView } from "@/components/donation-page-view";
import { getPageBySlug } from "@/lib/db/queries";
import { APP_NAME } from "@/lib/constants";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPageBySlug(slug);
  if (!page) {
    return { title: "Page not found", robots: { index: false, follow: false } };
  }
  return {
    title: page.title,
    description: page.intro.slice(0, 160),
    robots: { index: false, follow: false },
  };
}

export default async function PublicDonationPage({ params }: Props) {
  const { slug } = await params;
  const page = await getPageBySlug(slug);
  if (!page) notFound();
  return (
    <div className="grid gap-8">
      <DonationPageView page={page} hallmarkIdentity={page.hallmarkIdentity} />
      <p className="text-xs text-muted-foreground">
        {APP_NAME} does not process, track, or confirm payments.
      </p>
    </div>
  );
}
