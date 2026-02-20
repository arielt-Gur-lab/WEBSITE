-- Project page features: findings, external links (per plan)
ALTER TABLE projects ADD COLUMN IF NOT EXISTS findings TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS external_url TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS grant_url TEXT;
