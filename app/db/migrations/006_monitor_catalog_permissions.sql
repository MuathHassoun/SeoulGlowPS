BEGIN;

CREATE TABLE IF NOT EXISTS monitor_permission_defaults (
  setting_id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (setting_id = 1),
  products_create BOOLEAN NOT NULL DEFAULT FALSE,
  products_edit BOOLEAN NOT NULL DEFAULT FALSE,
  products_delete BOOLEAN NOT NULL DEFAULT FALSE,
  categories_create BOOLEAN NOT NULL DEFAULT FALSE,
  categories_edit BOOLEAN NOT NULL DEFAULT FALSE,
  categories_delete BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO monitor_permission_defaults (setting_id)
VALUES (1)
ON CONFLICT (setting_id) DO NOTHING;

CREATE TABLE IF NOT EXISTS monitor_permission_overrides (
  user_id BIGINT PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
  products_create BOOLEAN,
  products_edit BOOLEAN,
  products_delete BOOLEAN,
  categories_create BOOLEAN,
  categories_edit BOOLEAN,
  categories_delete BOOLEAN,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

COMMIT;
