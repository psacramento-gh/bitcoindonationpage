export type SqlExecutor = {
  query: <T extends Record<string, unknown> = Record<string, unknown>>(
    sql: string,
    params?: unknown[]
  ) => Promise<{ rows: T[] }>;
};

const REQUIRED_TABLES = [
  "pages",
  "sessions",
  "rate_limits",
  "moderation_events",
  "admin_sessions",
  "link_verifications",
  "legal_documents",
  "page_reports",
] as const;

/** Columns required on pages for the current application shape. */
const PAGES_COLUMNS: Record<string, { nullable: boolean }> = {
  id: { nullable: false },
  public_code: { nullable: true }, // may still be null until data backfill
  legacy_slug: { nullable: true },
  slug: { nullable: false },
  title: { nullable: false },
  intro: { nullable: false },
  links: { nullable: false },
  accent_color: { nullable: false },
  lightning_address: { nullable: false },
  bolt12_offer: { nullable: true },
  bolt12_bip353_address: { nullable: true },
  silent_payment_address: { nullable: true },
  bip47_paynym: { nullable: true },
  bip47_payment_code: { nullable: true },
  show_payment_method_details: { nullable: false },
  edit_key_verifier: { nullable: false },
  hallmark_identity: { nullable: false },
  status: { nullable: false },
  deactivated_at: { nullable: true },
  moderation_reason: { nullable: true },
  payment_details_confirmed_at: { nullable: true },
  confirmation_due_at: { nullable: true },
  delete_after_at: { nullable: true },
  terms_accepted_at: { nullable: true },
  terms_version: { nullable: true },
  privacy_version: { nullable: true },
  created_at: { nullable: false },
  updated_at: { nullable: false },
};

const REQUIRED_INDEXES = [
  "pages_public_code_unique",
  "pages_legacy_slug_unique",
  "pages_edit_key_verifier_unique",
  "pages_status_idx",
  "sessions_token_hash_unique",
  "legal_documents_kind_version_unique",
  "page_reports_page_id_idx",
  "page_reports_status_idx",
] as const;

const PAGE_REPORTS_COLUMNS: Record<string, { nullable: boolean }> = {
  id: { nullable: false },
  page_id: { nullable: true },
  page_public_code: { nullable: false },
  page_slug: { nullable: false },
  page_title: { nullable: false },
  reason: { nullable: false },
  description: { nullable: false },
  reporter_email: { nullable: true },
  identity_proof_url: { nullable: true },
  status: { nullable: false },
  created_at: { nullable: false },
  updated_at: { nullable: false },
};

export async function appTablesExist(executor: SqlExecutor): Promise<boolean> {
  const result = await executor.query<{ exists: boolean }>(
    `SELECT EXISTS (
       SELECT 1 FROM information_schema.tables
       WHERE table_schema = 'public' AND table_name = 'pages'
     ) AS exists`
  );
  return Boolean(result.rows[0]?.exists);
}

/**
 * Verify an existing database matches the current application schema shape.
 * Does not mutate data (preserves accent colors, pages, legal history, etc.).
 */
export async function verifyExistingSchema(
  executor: SqlExecutor
): Promise<{ ok: true } | { ok: false; problems: string[] }> {
  const problems: string[] = [];

  for (const table of REQUIRED_TABLES) {
    const present = await executor.query<{ exists: boolean }>(
      `SELECT EXISTS (
         SELECT 1 FROM information_schema.tables
         WHERE table_schema = 'public' AND table_name = $1
       ) AS exists`,
      [table]
    );
    if (!present.rows[0]?.exists) {
      problems.push(`Missing table: ${table}`);
    }
  }

  if (problems.length > 0) {
    return { ok: false, problems };
  }

  await verifyColumns(executor, "pages", PAGES_COLUMNS, problems);
  await verifyColumns(executor, "page_reports", PAGE_REPORTS_COLUMNS, problems);

  for (const indexName of REQUIRED_INDEXES) {
    const present = await executor.query<{ exists: boolean }>(
      `SELECT EXISTS (
         SELECT 1 FROM pg_indexes
         WHERE schemaname = 'public' AND indexname = $1
       ) AS exists`,
      [indexName]
    );
    if (!present.rows[0]?.exists) {
      problems.push(`Missing index: ${indexName}`);
    }
  }

  const fk = await executor.query<{
    delete_rule: string;
    is_deferrable: string;
  }>(
    `SELECT rc.delete_rule
     FROM information_schema.table_constraints tc
     JOIN information_schema.referential_constraints rc
       ON tc.constraint_name = rc.constraint_name
      AND tc.constraint_schema = rc.constraint_schema
     WHERE tc.table_schema = 'public'
       AND tc.table_name = 'page_reports'
       AND tc.constraint_type = 'FOREIGN KEY'
       AND tc.constraint_name = 'page_reports_page_id_fkey'`
  );
  if (!fk.rows[0]) {
    problems.push("Missing foreign key: page_reports_page_id_fkey");
  } else if (fk.rows[0].delete_rule !== "SET NULL") {
    problems.push(
      `page_reports_page_id_fkey delete rule is ${fk.rows[0].delete_rule}, expected SET NULL`
    );
  }

  // slug_reservations must already be gone (historical destructive upgrade).
  const slugReservations = await executor.query<{ exists: boolean }>(
    `SELECT EXISTS (
       SELECT 1 FROM information_schema.tables
       WHERE table_schema = 'public' AND table_name = 'slug_reservations'
     ) AS exists`
  );
  if (slugReservations.rows[0]?.exists) {
    problems.push(
      "Obsolete table slug_reservations still present; refuse adoption until removed"
    );
  }

  const legacySlugUnique = await executor.query<{ exists: boolean }>(
    `SELECT EXISTS (
       SELECT 1 FROM pg_indexes
       WHERE schemaname = 'public' AND indexname = 'pages_slug_unique'
     ) AS exists`
  );
  if (legacySlugUnique.rows[0]?.exists) {
    problems.push(
      "Obsolete index pages_slug_unique still present; refuse adoption until removed"
    );
  }

  return problems.length === 0 ? { ok: true } : { ok: false, problems };
}

async function verifyColumns(
  executor: SqlExecutor,
  table: string,
  expected: Record<string, { nullable: boolean }>,
  problems: string[]
): Promise<void> {
  const columns = await executor.query<{
    column_name: string;
    is_nullable: string;
  }>(
    `SELECT column_name, is_nullable
     FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = $1`,
    [table]
  );
  const byName = new Map(
    columns.rows.map((row) => [row.column_name, row.is_nullable === "YES"])
  );
  for (const [name, spec] of Object.entries(expected)) {
    if (!byName.has(name)) {
      problems.push(`Missing column: ${table}.${name}`);
      continue;
    }
    const nullable = byName.get(name);
    // Only enforce NOT NULL when we require non-null. Extra nullability on
    // public_code before backfill is allowed (spec.nullable true).
    if (!spec.nullable && nullable) {
      problems.push(`Column ${table}.${name} is nullable but must be NOT NULL`);
    }
  }
}
