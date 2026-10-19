import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalDocumentShell } from "@/components/legal-document-shell";
import { APP_NAME } from "@/lib/constants";
import {
  LEGAL_VERSIONS,
  privacyPath,
  renderTermsVersion,
  resolveLegalVersion,
  termsPath,
} from "@/lib/legal";
import { publicPageMetadata } from "@/lib/site-metadata";

type Props = {
  params: Promise<{ version: string }>;
};

export function generateStaticParams() {
  return LEGAL_VERSIONS.map((version) => ({ version }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { version: raw } = await params;
  const version = resolveLegalVersion(raw);
  if (!version || raw !== version) {
    return {};
  }
  return publicPageMetadata({
    title: `Terms of service (version ${version})`,
    description: `Terms of service for ${APP_NAME}, version ${version}.`,
    pathname: termsPath(version),
    robots: { index: false, follow: false },
  });
}

export default async function TermsVersionPage({ params }: Props) {
  const { version: raw } = await params;
  const version = resolveLegalVersion(raw);
  if (!version || raw !== version) notFound();

  return (
    <LegalDocumentShell kind="terms" version={version}>
      {renderTermsVersion(version, { privacyHref: privacyPath(version) })}
    </LegalDocumentShell>
  );
}
