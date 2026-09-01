import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const pages = pgTable(
  "pages",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    intro: text("intro").notNull(),
    externalUrl: text("external_url"),
    externalLinkLabel: text("external_link_label"),
    lightningAddress: text("lightning_address").notNull(),
    bolt12Offer: text("bolt12_offer"),
    silentPaymentAddress: text("silent_payment_address"),
    bip47PaymentCode: text("bip47_payment_code"),
    editKeyVerifier: text("edit_key_verifier").notNull(),
    hallmarkIdentity: text("hallmark_identity").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex("pages_slug_unique").on(table.slug),
    uniqueIndex("pages_edit_key_verifier_unique").on(table.editKeyVerifier),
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

export const slugReservations = pgTable(
  "slug_reservations",
  {
    slug: text("slug").primaryKey(),
    pageId: text("page_id").notNull(),
    reservedUntil: timestamp("reserved_until", { withTimezone: true }).notNull(),
  },
  (table) => [index("slug_reservations_until_idx").on(table.reservedUntil)]
);

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
  count: integer("count").notNull(),
});

export const schema = {
  pages,
  sessions,
  slugReservations,
  rateLimits,
};
