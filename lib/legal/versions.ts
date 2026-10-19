import { TERMS_VERSION } from "@/lib/constants";

/** Known legal document versions, oldest → newest. */
export const LEGAL_VERSIONS = ["1"] as const;

export type LegalVersion = (typeof LEGAL_VERSIONS)[number];

export function isLegalVersion(value: string): value is LegalVersion {
  return (LEGAL_VERSIONS as readonly string[]).includes(value);
}

/** Must stay aligned with `TERMS_VERSION` used at publish time. */
export function currentLegalVersion(): LegalVersion {
  if (!isLegalVersion(TERMS_VERSION)) {
    throw new Error(`TERMS_VERSION "${TERMS_VERSION}" is not a registered legal version.`);
  }
  return TERMS_VERSION;
}

export function termsPath(version?: string): string {
  return version ? `/terms/${version}` : "/terms";
}

export function privacyPath(version?: string): string {
  return version ? `/privacy/${version}` : "/privacy";
}
