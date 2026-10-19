import { notFound } from "next/navigation";
import { LegalDocumentShell } from "@/components/legal-document-shell";
import { LegalMarkdown } from "@/components/legal-markdown";
import { APP_NAME } from "@/lib/constants";
import { getCurrentLegalDocument } from "@/lib/legal/queries";
import { publicPageMetadata } from "@/lib/site-metadata";

export const dynamic = "force-dynamic";

export const metadata = publicPageMetadata({
  title: "Terms of service",
  description: `Terms of service for ${APP_NAME}.`,
  pathname: "/terms",
  robots: { index: false, follow: false },
});

export default async function TermsPage() {
  const doc = await getCurrentLegalDocument("terms");
  if (!doc) notFound();

  return (
    <LegalDocumentShell
      kind="terms"
      version={doc.version}
      currentVersion={doc.version}
      publishedAt={doc.publishedAt}
    >
      <LegalMarkdown markdown={doc.bodyMarkdown} />
    </LegalDocumentShell>
  );
}
