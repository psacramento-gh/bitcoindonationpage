export const LEGAL_DOCUMENT_KINDS = ["terms", "privacy"] as const;

export type LegalDocumentKind = (typeof LEGAL_DOCUMENT_KINDS)[number];

export type LegalDocument = {
  id: string;
  kind: LegalDocumentKind;
  version: string;
  bodyMarkdown: string;
  publishedAt: Date;
};

export function isLegalDocumentKind(value: string): value is LegalDocumentKind {
  return (LEGAL_DOCUMENT_KINDS as readonly string[]).includes(value);
}
