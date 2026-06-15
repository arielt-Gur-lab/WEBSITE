# Roadmap

High-level plan for the Plant Pathology Lab website.

**Current branch:** `v1.2-dev`  
**Production:** `main` (v1.12)

---

## Completed

| Area | Status | Notes |
|------|--------|-------|
| Core site + ISR | Done | All main public pages |
| Admin CRUD (6 modules) | Done | Themes, projects, people, publications, capabilities, news |
| DOI import | Done | Crossref + cache |
| Email OTP auth | Done | Admin allowlist + roles |
| Gallery + image picker | Done | v1.12 migrations 033–036 |
| Projects network view | Done | Cards/network toggle, filters |
| People profiles | Done | v1.2-dev: persons + organizations, project relationships |
| Org URL split | Done | `/uni` vs `/org` via `organization_kind` (038) |

---

## In progress (v1.2-dev)

- [ ] **Content seeding** — Real lab data for profiles, projects, and gallery
- [ ] **Docs & acceptance** — Update verification checklist for new profile routes
- [ ] **Merge to main** — After migrations 037–038 applied on production Supabase

---

## Next up (short term)

1. **Inline editing on public pages** — Edit affordances when logged in as admin (partially planned in original spec)
2. **Profile discovery** — Optional index or filters for external collaborators (without mixing into `/people` lab roster)
3. **Image uploads polish** — Re-index legacy uploads; optional bulk re-upload tool
4. **Hebrew (i18n)** — Dictionary + `[lang]` routes + RTL pass (scaffolding exists)

---

## Medium term

| Feature | Description |
|---------|-------------|
| ORCID bulk import | Import publication list from ORCID profile |
| Global search | Search across publications, projects, news, people |
| Advanced publication filters | Theme, project, author, method tags |
| Analytics | Page views, popular publications (privacy-conscious) |
| Export tools | CV / publication list generation for lab members |

---

## Long term

| Feature | Description |
|---------|-------------|
| Content versioning | History and rollback for admin edits |
| Public API | Read-only API for integrations |
| Rich media | Video embeds, figure galleries on project pages |
| Notifications | Email digests for news or publication updates |

---

## Explicitly out of scope (for now)

- Multi-tenant / multiple labs on one install
- Public user accounts (commenting, subscriptions)
- Full WYSIWYG page builder

---

## How to propose changes

1. Add or adjust an item in this file on `v1.2-dev`
2. Note the change in [CHANGELOG.md](CHANGELOG.md) when implemented
3. Add migration steps to [Migration instructions](guides/MIGRATION_INSTRUCTIONS.md) if schema changes
