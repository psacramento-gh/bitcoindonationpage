-- Canonical current schema for fresh installs.
-- Intentionally omits historical one-shot data resets and destructive upgrade ops.
-- Existing databases are adopted via schema verification, not by replaying this file's
-- historical predecessors.

CREATE TABLE IF NOT EXISTS pages (
  id text PRIMARY KEY,
  public_code text NOT NULL,
  legacy_slug text,
  slug text NOT NULL,
  title text NOT NULL,
  intro text NOT NULL,
  links jsonb NOT NULL DEFAULT '[]'::jsonb,
  accent_color text NOT NULL DEFAULT 'blue',
  lightning_address text NOT NULL,
  bolt12_offer text,
  bolt12_bip353_address text,
  silent_payment_address text,
  bip47_paynym text,
  bip47_payment_code text,
  show_payment_method_details boolean NOT NULL DEFAULT true,
  edit_key_verifier text NOT NULL,
  hallmark_identity text NOT NULL,
  status text NOT NULL DEFAULT 'active',
  deactivated_at timestamptz,
  moderation_reason text,
  payment_details_confirmed_at timestamptz,
  confirmation_due_at timestamptz,
  delete_after_at timestamptz,
  terms_accepted_at timestamptz,
  terms_version text,
  privacy_version text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS pages_public_code_unique ON pages (public_code);
CREATE UNIQUE INDEX IF NOT EXISTS pages_legacy_slug_unique ON pages (legacy_slug);
CREATE UNIQUE INDEX IF NOT EXISTS pages_edit_key_verifier_unique ON pages (edit_key_verifier);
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
CREATE INDEX IF NOT EXISTS page_reports_page_id_idx ON page_reports (page_id);
CREATE INDEX IF NOT EXISTS page_reports_status_idx ON page_reports (status);
CREATE INDEX IF NOT EXISTS page_reports_created_at_idx ON page_reports (created_at);
