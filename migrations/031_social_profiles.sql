-- R015 profile only. R016 must explicitly qualify any member visibility.
CREATE TABLE IF NOT EXISTS smartploy_social_profiles (
  user_id TEXT PRIMARY KEY REFERENCES smartploy_users(user_id) ON DELETE CASCADE,
  handle TEXT NOT NULL UNIQUE
    CHECK (handle ~ '^[a-z][a-z0-9_]{2,23}$'),
  display_name TEXT NOT NULL CHECK (char_length(display_name) BETWEEN 2 AND 60),
  headline TEXT NOT NULL DEFAULT '' CHECK (char_length(headline) <= 120),
  bio TEXT NOT NULL DEFAULT '' CHECK (char_length(bio) <= 1000),
  discoverable BOOLEAN NOT NULL DEFAULT false CHECK (NOT discoverable),
  revision TEXT NOT NULL CHECK (revision ~ '^[0-9a-f]{32}
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
