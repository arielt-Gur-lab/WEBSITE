-- Many-to-many: projects <-> themes (research areas)
CREATE TABLE IF NOT EXISTS project_themes (
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  theme_id UUID REFERENCES themes(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, theme_id)
);

-- Migrate existing theme_id to project_themes
INSERT INTO project_themes (project_id, theme_id)
SELECT id, theme_id
FROM projects
WHERE theme_id IS NOT NULL
ON CONFLICT (project_id, theme_id) DO NOTHING;

CREATE INDEX IF NOT EXISTS idx_project_themes_theme_id ON project_themes(theme_id);

-- RLS: public read, admin full (consistent with other tables)
ALTER TABLE project_themes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read access" ON project_themes FOR SELECT USING (true);
CREATE POLICY "Admin full access" ON project_themes FOR ALL
USING (auth.email() IN (SELECT email FROM admin_allowlist));
