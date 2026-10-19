import { LegalDocumentShell } from "@/components/legal-document-shell";
import { APP_NAME } from "@/lib/constants";
import { currentLegalVersion, renderPrivacyVersion } from "@/lib/legal";
import { publicPageMetadata } from "@/lib/site-metadata";

export const metadata = publicPageMetadata({
  title: "Privacy",
  description: `Privacy policy for ${APP_NAME}.`,
  pathname: "/privacy",
});

export default function PrivacyPage() {
  const version = currentLegalVersion();
  return (
    <LegalDocumentShell kind="privacy" version={version} gapClassName="gap-6">
      {renderPrivacyVersion(version)}
    </LegalDocumentShell>
  );
}
