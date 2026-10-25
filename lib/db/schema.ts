import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type { ExternalLink } from "@/lib/types";

export const pages = pgTable(
  "pages",
  {
    id: text("id").primaryKey(),
    publicCode: text("public_code").notNull(),
    legacySlug: text("legacy_slug"),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    intro: text("intro").notNull(),
    links: jsonb("links").$type<ExternalLink[]>().notNull().default([]),
    /** Fixed palette key; see `lib/accent-colors.ts`. Defaults to orange. */
    accentColor: text("accent_color").notNull().default("orange"),
    lightningAddress: text("lightning_address").notNull(),
    bolt12Offer: text("bolt12_offer"),
    bolt12Bip353Address: text("bolt12_bip353_address"),
    silentPaymentAddress: text("silent_payment_address"),
    bip47Paynym: text("bip47_paynym"),
    bip47PaymentCode: text("bip47_payment_code"),
    /** When false, public pages and embeds omit the About accordion on every card. */
    showPaymentMethodDetails: boolean("show_payment_method_details")
      .notNull()
      .default(true),
    editKeyVerifier: text("edit_key_verifier").notNull(),
    hallmarkIdentity: text("hallmark_identity").notNull(),
    status: text("status").notNull().default("active"),
    deactivatedAt: timestamp("deactivated_at", { withTimezone: true }),
    moderationReason: text("moderation_reason"),
    paymentDetailsConfirmedAt: timestamp("payment_details_confirmed_at", {
      withTimezone: true,
    }),
    confirmationDueAt: timestamp("confirmation_due_at", { withTimezone: true }),
    deleteAfterAt: timestamp("delete_after_at", { withTimezone: true }),
    termsAcceptedAt: timestamp("terms_accepted_at", { withTimezone: true }),
    termsVersion: text("terms_version"),
    privacyVersion: text("privacy_version"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex("pages_public_code_unique").on(table.publicCode),
    uniqueIndex("pages_legacy_slug_unique").on(table.legacySlug),
    uniqueIndex("pages_edit_key_verifier_unique").on(table.editKeyVerifier),
    index("pages_status_idx").on(table.status),
    index("pages_created_at_idx").on(table.createdAt),
    index("pages_confirmation_due_at_idx").on(table.confirmationDueAt),
    index("pages_delete_after_at_idx").on(table.deleteAfterAt),
  ]
);

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    pageId: text("page_id")
      .notNull()
      .references(() => pages.id, { onDelete: "cascade" }),
    sessionTokenHash: text("session_token_hash").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex("sessions_token_hash_unique").on(table.sessionTokenHash),
    index("sessions_page_id_idx").on(table.pageId),
  ]
);

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
  count: integer("count").notNull(),
});

export const moderationEvents = pgTable(
  "moderation_events",
  {
    id: text("id").primaryKey(),
    pageId: text("page_id")
      .notNull()
      .references(() => pages.id, { onDelete: "cascade" }),
    action: text("action").notNull(),
    reason: text("reason"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  },
  (table) => [index("moderation_events_page_id_idx").on(table.pageId)]
);

export const adminSessions = pgTable(
  "admin_sessions",
  {
    id: text("id").primaryKey(),
    sessionTokenHash: text("session_token_hash").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex("admin_sessions_token_hash_unique").on(table.sessionTokenHash),
  ]
);

/**
 * Per-link external verification state (GitHub + domain; X later).
 * Keyed by page + canonical link URL so changing a URL drops the old badge.
 */
export const linkVerifications = pgTable(
  "link_verifications",
  {
    id: text("id").primaryKey(),
    pageId: text("page_id")
      .notNull()
      .references(() => pages.id, { onDelete: "cascade" }),
    provider: text("provider").notNull(),
    linkUrl: text("link_url").notNull(),
    status: text("status").notNull().default("unverified"),
    method: text("method"),
    proofToken: text("proof_token").notNull(),
    subjectId: text("subject_id"),
    subjectLogin: text("subject_login"),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    lastCheckedAt: timestamp("last_checked_at", { withTimezone: true }),
    lastError: text("last_error"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex("link_verifications_page_provider_url_unique").on(
      table.pageId,
      table.provider,
      table.linkUrl
    ),
    index("link_verifications_page_id_idx").on(table.pageId),
    index("link_verifications_status_checked_idx").on(
      table.status,
      table.lastCheckedAt
    ),
  ]
);

/** Immutable published versions of Terms of service and Privacy policy. */
export const legalDocuments = pgTable(
  "legal_documents",
  {
    id: text("id").primaryKey(),
    kind: text("kind").notNull(),
    version: text("version").notNull(),
    bodyMarkdown: text("body_markdown").notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex("legal_documents_kind_version_unique").on(table.kind, table.version),
    index("legal_documents_kind_published_at_idx").on(table.kind, table.publishedAt),
  ]
);

/** Public reports against a specific donation page (Terms / abuse). */
export const pageReports = pgTable(
  "page_reports",
  {
    id: text("id").primaryKey(),
    // Nullable + SET NULL so deleting a page cannot erase open report evidence.
    pageId: text("page_id").references(() => pages.id, { onDelete: "set null" }),
    pagePublicCode: text("page_public_code").notNull(),
    pageSlug: text("page_slug").notNull(),
    pageTitle: text("page_title").notNull(),
    reason: text("reason").notNull(),
    description: text("description").notNull(),
    reporterEmail: text("reporter_email"),
    identityProofUrl: text("identity_proof_url"),
    status: text("status").notNull().default("open"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
  },
  (table) => [
    index("page_reports_page_id_idx").on(table.pageId),
    index("page_reports_status_idx").on(table.status),
    index("page_reports_created_at_idx").on(table.createdAt),
  ]
);

export const schema = {
  pages,
  sessions,
  rateLimits,
  moderationEvents,
  adminSessions,
  linkVerifications,
  legalDocuments,
  pageReports,
};
