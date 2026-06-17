# Changelog

All notable changes to the Plant Pathology Lab website.

**Versioning:** Production releases live on `main`. Active development is on `v1.2.1-dev` after v1.2 merged to main.

Format loosely follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

---

## [Unreleased] — v1.2.1

### Added
- Public `/search` route with `q` query parameter support, a responsive search input, and grouped result sections for projects, publications, people, organizations, news, and capabilities.
- Project search results in global search, matching title, summary, and description while showing project status, linked research themes, and project links.
- Public `/collaborators` discovery page for external people, universities, institutions, and companies/organizations, with basic entity-type filters.
- External collaborator person profiles (migration `040_external_collaborators.sql`) with optional organization affiliation, excluded from `/people` and discoverable at `/collaborators`.
- Main navigation search entry point linking to `/search`.
- Lightweight admin edit shortcuts on public detail pages for authorized admin users, pointing to existing admin screens.
- Basic publication filters for year, related project, and research theme, preserving filter state in the URL where possible.
- Clear empty states for search, profile discovery, and publication filters.
- v1.2.1 acceptance checklist.

### Changed
- `/people` remains limited to lab team members; external collaborators and organizations are discovered through `/collaborators`.
- Publication browsing keeps the existing list experience while adding focused filters.
- v1.2.1 remains English-only and does not introduce i18n, Hebrew, RTL, or `[lang]` routing.

### Fixed
- Clarifies the roster/discovery split introduced by v1.2 so external collaborators and organizations do not mix into the lab team page.

---

## [v1.2] — 2026

### Added
- **People profiles expansion** (migration `037_expand_people_profiles.sql`)
  - `people.entity_type`: `person` | `organization` with `display_name` for organizations
  - Project relationship roles on `project_people`: `collaborator`, `acknowledged`, `company_university`, `other_researcher`
  - Optional `relationship_title`, `relationship_note`, `display_order` per project link
  - Public profile pages: `/people/[slug]` (people), `/uni/[slug]` (universities), `/org/[slug]` (other organizations)
  - `ProfilePageView`, `ProfileContactLinks`, grouped related projects by relationship role
  - Admin: person/organization toggle in People CRUD; relationship editor on project edit (replaces simple team checkboxes)
  - Export/import includes `entity_type`, relationship fields, and profile metadata
- **Organization kind** (migration `038_organization_kind.sql`)
  - `organization_kind` enum: `university` | `institution`
  - Universities route to `/uni/…`; institutions and companies route to `/org/…`
  - Admin "Organization type" selector when creating/editing organizations
  - Sitemap includes correct URLs per profile type
- **Profile helpers** in `lib/constants/people.ts`: `getProfilePath`, `getProfilePublicUrl`, `isLabStaffMember`

### Changed
- `/people` lists lab team members only (people with a `lab_role`); external profiles and organizations have dedicated public URLs
- Project public pages link collaborators using role-aware profile paths
- Migration `037` is self-contained: ensures admin-role helpers exist before `project_people` RLS policies
- **Removed `/research` page** — themes remain on home (`ThemeIconBar`) and projects; `301` redirect `/research` → `/projects`
- **Flat header nav** — Projects and Capabilities are top-level links; Research dropdown removed (About dropdown kept)
- Hero button 1 default → `/projects` (migration `039` updates existing `site_settings`)

### Database
- Run migrations **037** then **038** on existing databases; then `NOTIFY pgrst, 'reload schema';`
- See [Migration instructions](guides/MIGRATION_INSTRUCTIONS.md#people-profiles-expansion--v12-dev)

---

## [v1.12] — 2026

### Added
- Admin roles: `admin`, `assistant_admin`, `lab_partner` (migration 027–031)
- Per-project edit access for assistant admins and lab partners
- Gallery `project_id` link to projects (migrations 026, 034)
- Uploads storage bucket and `uploaded_images` index for admin **Choose Image** picker (migrations 033, 035, 036)
- PostgREST schema reload guidance after DDL (migration 032 optional on hosted Supabase)

### Fixed
- RLS and schema-cache errors for `admin_allowlist.role`, `gallery_images.project_id`, `uploaded_images`

---

## [v1.1] — 2026

### Added
- Projects network graph view with filters and project drawer
- Project detail pages with findings, team, publications, news
- Capabilities detail pages
- Home hero buttons, announcement banner, join page structure
- Image display dimensions, site settings, admin activity log
- OTP login (6-digit code) alongside session duration options
- Gallery with lightbox, categories, and featured images
- News and capabilities image URLs

---

## [v1.0] — Concept demo (February 2026)

### Added
- Next.js 14 App Router site with ISR (1-hour revalidate)
- Supabase PostgreSQL schema, RLS, email auth, admin allowlist
- Full admin CRUD: themes, projects, people, publications, capabilities, news
- DOI import from Crossref with caching and APA citations
- Public pages: home, research, projects, people, publications, capabilities, news, contact, join, gallery
- shadcn/ui + Tailwind, WCAG-oriented markup, i18n-ready structure

---

For detailed completion notes from earlier milestones, see [changelog/](changelog/).
