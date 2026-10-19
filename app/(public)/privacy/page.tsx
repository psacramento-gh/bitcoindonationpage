import { notFound } from "next/navigation";
import { LegalDocumentShell } from "@/components/legal-document-shell";
import { LegalMarkdown } from "@/components/legal-markdown";
import { APP_NAME } from "@/lib/constants";
import { getCurrentLegalDocument } from "@/lib/legal/queries";
import { publicPageMetadata } from "@/lib/site-metadata";

export const dynamic = "force-dynamic";

export const metadata = publicPageMetadata({
  title: "Privacy",
  description: `Privacy policy for ${APP_NAME}.`,
  pathname: "/privacy",
});

export default async function PrivacyPage() {
  const doc = await getCurrentLegalDocument("privacy");
  if (!doc) notFound();

  return (
    <LegalDocumentShell
      kind="privacy"
      version={doc.version}
      currentVersion={doc.version}
      publishedAt={doc.publishedAt}
      gapClassName="gap-6"
    >
      <LegalMarkdown markdown={doc.bodyMarkdown} />
    </LegalDocumentShell>
  );
}
