import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalDocumentShell } from "@/components/legal-document-shell";
import { LegalMarkdown } from "@/components/legal-markdown";
import { APP_NAME } from "@/lib/constants";
import { termsPath } from "@/lib/legal/paths";
import {
  getCurrentLegalDocument,
  getLegalDocument,
} from "@/lib/legal/queries";
import { publicPageMetadata } from "@/lib/site-metadata";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ version: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { version } = await params;
  const doc = await getLegalDocument("terms", version);
  if (!doc) return {};
  return publicPageMetadata({
    title: `Terms of service (version ${doc.version})`,
    description: `Terms of service for ${APP_NAME}, version ${doc.version}.`,
    pathname: termsPath(doc.version),
    robots: { index: false, follow: false },
  });
}

export default async function TermsVersionPage({ params }: Props) {
  const { version } = await params;
  const [doc, current] = await Promise.all([
    getLegalDocument("terms", version),
    getCurrentLegalDocument("terms"),
  ]);
  if (!doc || !current) notFound();

  return (
    <LegalDocumentShell
      kind="terms"
      version={doc.version}
      currentVersion={current.version}
      publishedAt={doc.publishedAt}
    >
      <LegalMarkdown markdown={doc.bodyMarkdown} />
    </LegalDocumentShell>
  );
}
