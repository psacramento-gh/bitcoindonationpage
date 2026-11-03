/**
 * Historical request-time bootstrap SQL (CREATE IF NOT EXISTS + ALTER chain +
 * one-shot data updates). Kept only for upgrade-from-legacy tests and fixtures.
 *
 * Production and local setup use explicit migrations:
 * - fresh install: drizzle/0001_canonical_schema.sql
 * - existing DB: schema adoption verification (lib/db/adopt.ts)
 * Do not reintroduce this script on the visitor request path.
 */
export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS pages (
  id text PRIMARY KEY,
  slug text NOT NULL,
  title text NOT NULL,
  intro text NOT NULL,
  external_url text,
  external_link_label text,
  links jsonb NOT NULL DEFAULT '[]'::jsonb,
  lightning_address text NOT NULL,
  bolt12_offer text,
  bolt12_bip353_address text,
  silent_payment_address text,
  bip47_paynym text,
  bip47_payment_code text,
  edit_key_verifier text NOT NULL,
  hallmark_identity text NOT NULL,
  status text NOT NULL DEFAULT 'active',
  deactivated_at timestamptz,
  moderation_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS pages_edit_key_verifier_unique ON pages (edit_key_verifier);

ALTER TABLE pages ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active';
ALTER TABLE pages ADD COLUMN IF NOT EXISTS deactivated_at timestamptz;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS moderation_reason text;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS links jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS bolt12_bip353_address text;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS bip47_paynym text;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS public_code text;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS legacy_slug text;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS payment_details_confirmed_at timestamptz;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS confirmation_due_at timestamptz;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS delete_after_at timestamptz;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS terms_accepted_at timestamptz;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS terms_version text;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS privacy_version text;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS show_payment_method_details boolean NOT NULL DEFAULT true;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS accent_color text NOT NULL DEFAULT 'blue';
ALTER TABLE pages ALTER COLUMN accent_color SET DEFAULT 'blue';

CREATE TABLE IF NOT EXISTS schema_bootstrap_meta (
  key text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);

WITH accent_reset_122 AS (
  INSERT INTO schema_bootstrap_meta (key)
  SELECT 'reset_accent_to_blue_122'
  WHERE NOT EXISTS (
    SELECT 1 FROM schema_bootstrap_meta WHERE key = 'reset_accent_to_blue_122'
  )
  RETURNING key
)
UPDATE pages
SET accent_color = 'blue'
WHERE EXISTS (SELECT 1 FROM accent_reset_122);

UPDATE pages
SET
  confirmation_due_at = (CURRENT_TIMESTAMP AT TIME ZONE 'UTC') + INTERVAL '12 months',
  delete_after_at = (CURRENT_TIMESTAMP AT TIME ZONE 'UTC') + INTERVAL '18 months'
WHERE confirmation_due_at IS NULL;

UPDATE pages
SET
  links = jsonb_build_array(
    jsonb_build_object('label', external_link_label, 'url', external_url)
  ),
  external_url = NULL,
  external_link_label = NULL
WHERE external_url IS NOT NULL
  AND btrim(external_url) <> ''
  AND external_link_label IS NOT NULL
  AND btrim(external_link_label) <> ''
  AND links = '[]'::jsonb;

UPDATE pages
SET
  external_url = NULL,
  external_link_label = NULL
WHERE external_url IS NOT NULL
  OR external_link_label IS NOT NULL;

DROP INDEX IF EXISTS pages_slug_unique;
CREATE UNIQUE INDEX IF NOT EXISTS pages_public_code_unique ON pages (public_code);
CREATE UNIQUE INDEX IF NOT EXISTS pages_legacy_slug_unique ON pages (legacy_slug);

CREATE INDEX IF NOT EXISTS pages_status_idx ON pages (status);
CREATE INDEX IF NOT EXISTS pages_created_at_idx ON pages (created_at);
CREATE INDEX IF NOT EXISTS pages_confirmation_due_at_idx ON pages (confirmation_due_at);
CREATE INDEX IF NOT EXISTS pages_delete_after_at_idx ON pages (delete_after_at);

CREATE TABLE IF NOT EXISTS sessions (
  id text PRIMARY KEY,
  page_id text NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
  session_token_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS sessions_token_hash_unique ON sessions (session_token_hash);
CREATE INDEX IF NOT EXISTS sessions_page_id_idx ON sessions (page_id);

DROP TABLE IF EXISTS slug_reservations;

CREATE TABLE IF NOT EXISTS rate_limits (
  key text PRIMARY KEY,
  window_start timestamptz NOT NULL,
  count integer NOT NULL
);

CREATE TABLE IF NOT EXISTS moderation_events (
  id text PRIMARY KEY,
  page_id text NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
  action text NOT NULL,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS moderation_events_page_id_idx ON moderation_events (page_id);

CREATE TABLE IF NOT EXISTS admin_sessions (
  id text PRIMARY KEY,
  session_token_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS admin_sessions_token_hash_unique ON admin_sessions (session_token_hash);

CREATE TABLE IF NOT EXISTS link_verifications (
  id text PRIMARY KEY,
  page_id text NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
  provider text NOT NULL,
  link_url text NOT NULL,
  status text NOT NULL DEFAULT 'unverified',
  method text,
  proof_token text NOT NULL,
  subject_id text,
  subject_login text,
  verified_at timestamptz,
  last_checked_at timestamptz,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS link_verifications_page_provider_url_unique
  ON link_verifications (page_id, provider, link_url);
CREATE INDEX IF NOT EXISTS link_verifications_page_id_idx ON link_verifications (page_id);
CREATE INDEX IF NOT EXISTS link_verifications_status_checked_idx
  ON link_verifications (status, last_checked_at);

CREATE TABLE IF NOT EXISTS legal_documents (
  id text PRIMARY KEY,
  kind text NOT NULL,
  version text NOT NULL,
  body_markdown text NOT NULL,
  published_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS legal_documents_kind_version_unique
  ON legal_documents (kind, version);
CREATE INDEX IF NOT EXISTS legal_documents_kind_published_at_idx
  ON legal_documents (kind, published_at);

CREATE TABLE IF NOT EXISTS page_reports (
  id text PRIMARY KEY,
  page_id text REFERENCES pages(id) ON DELETE SET NULL,
  page_public_code text NOT NULL,
  page_slug text NOT NULL,
  page_title text NOT NULL,
  reason text NOT NULL,
  description text NOT NULL,
  reporter_email text,
  identity_proof_url text,
  status text NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE page_reports ADD COLUMN IF NOT EXISTS page_public_code text;
ALTER TABLE page_reports ADD COLUMN IF NOT EXISTS page_slug text;
ALTER TABLE page_reports ADD COLUMN IF NOT EXISTS page_title text;

UPDATE page_reports AS pr
SET
  page_public_code = p.public_code,
  page_slug = p.slug,
  page_title = p.title
FROM pages AS p
WHERE pr.page_id = p.id
  AND (
    pr.page_public_code IS NULL
    OR pr.page_slug IS NULL
    OR pr.page_title IS NULL
  );

UPDATE page_reports
SET
  page_public_code = COALESCE(page_public_code, 'unknown'),
  page_slug = COALESCE(page_slug, 'unknown'),
  page_title = COALESCE(page_title, 'Deleted page')
WHERE page_public_code IS NULL
   OR page_slug IS NULL
   OR page_title IS NULL;

ALTER TABLE page_reports ALTER COLUMN page_public_code SET NOT NULL;
ALTER TABLE page_reports ALTER COLUMN page_slug SET NOT NULL;
ALTER TABLE page_reports ALTER COLUMN page_title SET NOT NULL;

ALTER TABLE page_reports DROP CONSTRAINT IF EXISTS page_reports_page_id_fkey;
ALTER TABLE page_reports ALTER COLUMN page_id DROP NOT NULL;
ALTER TABLE page_reports
  ADD CONSTRAINT page_reports_page_id_fkey
  FOREIGN KEY (page_id) REFERENCES pages(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS page_reports_page_id_idx ON page_reports (page_id);
CREATE INDEX IF NOT EXISTS page_reports_status_idx ON page_reports (status);
CREATE INDEX IF NOT EXISTS page_reports_created_at_idx ON page_reports (created_at);
`;
