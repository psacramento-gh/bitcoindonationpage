import { LegalDocumentShell } from "@/components/legal-document-shell";
import { APP_NAME } from "@/lib/constants";
import {
  currentLegalVersion,
  privacyPath,
  renderTermsVersion,
} from "@/lib/legal";
import { publicPageMetadata } from "@/lib/site-metadata";

export const metadata = publicPageMetadata({
  title: "Terms of service",
  description: `Terms of service for ${APP_NAME}.`,
  pathname: "/terms",
  robots: { index: false, follow: false },
});

export default function TermsPage() {
  const version = currentLegalVersion();
  return (
    <LegalDocumentShell kind="terms" version={version}>
      {renderTermsVersion(version, { privacyHref: privacyPath() })}
    </LegalDocumentShell>
  );
}
