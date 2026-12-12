-- Run once in pgAdmin while connected to thommic_tech.
-- Admin sessions store only a SHA-256 hash of the browser token.
CREATE TABLE IF NOT EXISTS admin_sessions (
  id BIGSERIAL PRIMARY KEY,
  admin_user_id BIGINT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS admin_sessions_expires_idx ON admin_sessions(expires_at);
CREATE INDEX IF NOT EXISTS inquiries_created_at_idx ON inquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS customers_created_at_idx ON customers(created_at DESC);
CREATE INDEX IF NOT EXISTS projects_status_idx ON projects(status);
CREATE INDEX IF NOT EXISTS invoices_status_idx ON invoices(status);

-- Permissions for the Node.js application role used by this project.
GRANT SELECT ON TABLE admin_users TO thommic_app;
GRANT SELECT, INSERT, DELETE ON TABLE admin_sessions TO thommic_app;
GRANT SELECT, INSERT ON TABLE activity_logs TO thommic_app;
GRANT SELECT, UPDATE ON TABLE inquiries TO thommic_app;
GRANT SELECT ON TABLE customers, projects, quotations, invoices, payments TO thommic_app;
GRANT USAGE, SELECT ON SEQUENCE admin_sessions_id_seq TO thommic_app;
GRANT USAGE, SELECT ON SEQUENCE activity_logs_id_seq TO thommic_app;
GRANT UPDATE ON TABLE projects, quotations, invoices TO thommic_app;


-- Anonymous AI chat transcripts. No visitor IP, name, email, or account identity is stored.
CREATE TABLE IF NOT EXISTS assistant_conversations (
  id UUID PRIMARY KEY,
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  first_message TEXT NOT NULL,
  message_count INTEGER NOT NULL DEFAULT 0,
  source VARCHAR(20) NOT NULL DEFAULT 'ai',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS assistant_conversations_last_message_idx
  ON assistant_conversations(last_message_at DESC);
GRANT SELECT, INSERT, UPDATE ON TABLE assistant_conversations TO thommic_app;
