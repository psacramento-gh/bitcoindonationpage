/** Client-safe legal helpers. Import DB queries from `@/lib/legal/queries`. */
export { formatLegalPublishedAt } from "@/lib/legal/format";
export { privacyPath, termsPath, legalPath } from "@/lib/legal/paths";
export {
  LEGAL_DOCUMENT_KINDS,
  isLegalDocumentKind,
  type LegalDocument,
  type LegalDocumentKind,
} from "@/lib/legal/types";
