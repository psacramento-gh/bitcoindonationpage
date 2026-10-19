import type { ReactNode } from "react";
import { PrivacyV1Content } from "@/lib/legal/privacy-v1";
import { TermsV1Content } from "@/lib/legal/terms-v1";
import {
  currentLegalVersion,
  isLegalVersion,
  privacyPath,
  type LegalVersion,
  termsPath,
} from "@/lib/legal/versions";

export function renderTermsVersion(
  version: LegalVersion,
  options?: { privacyHref?: string }
): ReactNode {
  const privacyHref = options?.privacyHref ?? privacyPath(version);
  switch (version) {
    case "1":
      return <TermsV1Content privacyHref={privacyHref} />;
  }
}

export function renderPrivacyVersion(version: LegalVersion): ReactNode {
  switch (version) {
    case "1":
      return <PrivacyV1Content />;
  }
}

export function resolveLegalVersion(version: string | undefined): LegalVersion | null {
  if (!version) return currentLegalVersion();
  return isLegalVersion(version) ? version : null;
}

export function termsDocumentPath(version: LegalVersion): string {
  return termsPath(version);
}

export function privacyDocumentPath(version: LegalVersion): string {
  return privacyPath(version);
}
