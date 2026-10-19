import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalDocumentShell } from "@/components/legal-document-shell";
import { LegalMarkdown } from "@/components/legal-markdown";
import { APP_NAME } from "@/lib/constants";
import { privacyPath } from "@/lib/legal/paths";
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
  const doc = await getLegalDocument("privacy", version);
  if (!doc) return {};
  return publicPageMetadata({
    title: `Privacy (version ${doc.version})`,
    description: `Privacy policy for ${APP_NAME}, version ${doc.version}.`,
    pathname: privacyPath(doc.version),
    robots: { index: false, follow: false },
  });
}

export default async function PrivacyVersionPage({ params }: Props) {
  const { version } = await params;
  const [doc, current] = await Promise.all([
    getLegalDocument("privacy", version),
    getCurrentLegalDocument("privacy"),
  ]);
  if (!doc || !current) notFound();

  return (
    <LegalDocumentShell
      kind="privacy"
      version={doc.version}
      currentVersion={current.version}
      publishedAt={doc.publishedAt}
      gapClassName="gap-6"
    >
      <LegalMarkdown markdown={doc.bodyMarkdown} />
    </LegalDocumentShell>
  );
}
