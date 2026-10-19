export { formatLegalPublishedAt } from "@/lib/legal/format";
export { privacyPath, termsPath, legalPath } from "@/lib/legal/paths";
export {
  getCurrentLegalDocument,
  getCurrentLegalVersions,
  getLegalDocument,
  listLegalDocuments,
  publishLegalDocument,
} from "@/lib/legal/queries";
export {
  LEGAL_DOCUMENT_KINDS,
  isLegalDocumentKind,
  type LegalDocument,
  type LegalDocumentKind,
} from "@/lib/legal/types";
