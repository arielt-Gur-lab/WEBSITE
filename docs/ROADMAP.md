# Roadmap

High-level plan for the Plant Pathology Lab website.

**Current branch:** `v1.2.1-dev`  
**Production:** `main` (v1.2)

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
| People profiles | Done | v1.2: persons + organizations, project relationships |
| Org URL split | Done | `/uni` vs `/org` via `organization_kind` (038) |

---

## Next release — v1.2.1

Theme: Search & Discovery Patch

### Release goal
Improve search, browsing, and editorial navigation after the v1.2 people/profile expansion.

### Must have

1. Global search skeleton
   - Add a public `/search` route.
   - Support query parameter `q`, for example `/search?q=apple`.
   - Add a search input.
   - Preserve the query in the URL.
   - Render grouped result sections:
     - Projects
     - Publications
     - People
     - Organizations
     - News
     - Capabilities
   - At this stage, the page may show empty states or partial real results.
   - The UI must be responsive.

2. Project search implementation
   - Search project title.
   - Search project summary/description.
   - Show project status.
   - Show linked research themes if available.
   - Link each result to the project page.

3. Profile discovery page
   - Add a public discovery/index page at `/profiles` for external collaborators and organizations.
   - Keep `/people` limited to lab team members.
   - Include:
     - external people
     - universities
     - institutions
     - companies/organizations
   - Provide basic filters by entity type.
   - Link results to the correct profile route:
     - `/people/[slug]` for people
     - `/uni/[slug]` for universities
     - `/org/[slug]` for institutions and other organizations

4. Admin edit shortcuts
   - When an authorized admin user is logged in, show lightweight edit links on public pages.
   - Do not implement full inline editing.
   - Edit links should point to existing admin edit screens.
   - Add shortcuts for:
     - project pages
     - person profiles
     - university/organization profiles
     - news pages
     - capability pages where applicable

5. Publication filters
   - Add basic filters to the publications page:
     - year
     - author
     - related project if available
     - research theme if available
   - Preserve filter state in the URL when possible.
   - Keep the implementation simple and stable.

### Should have

6. Search entry point in navigation
   - Add a visible or accessible search link/icon/input in the main navigation.
   - It should navigate to `/search`.

7. Better empty states
   - Add clear empty-state messages for:
     - no search query
     - no results
     - no collaborators
     - no publications matching filters

8. Documentation and QA
   - Add a short acceptance checklist for v1.2.1.
   - Document any schema changes if they are introduced.
   - Avoid schema changes unless clearly necessary.

### Not in v1.2.1

- Full inline editing
- Multilingual support
- i18n infrastructure
- Hebrew support
- RTL support
- `[lang]` routes
- ORCID bulk import
- Analytics dashboard
- Public API
- Public user accounts
- Comments
- Content versioning
- Full WYSIWYG editor

### Suggested implementation order

1. Add `/search` route with query parameter support and grouped empty states.
2. Implement project search only.
3. Add search entry point in the main navigation.
4. Add profile discovery page.
5. Add publication filters.
6. Add admin edit shortcuts.
7. Add empty states and QA checklist.

### Acceptance checklist

- `/search` loads successfully.
- `/search?q=test` preserves and displays the query.
- Search page renders grouped result sections.
- Project results appear when matching project title or description.
- Project search results link to the correct project page.
- Search page works on mobile.
- Navigation includes access to search.
- External collaborator/organization discovery page loads.
- `/people` remains limited to lab team members.
- Universities link to `/uni/[slug]`.
- Institutions and companies link to `/org/[slug]`.
- Admin edit shortcuts appear only for authorized users.
- Non-admin users do not see edit shortcuts.
- Publication filters work and do not break the existing publication list.
- The site remains English-only.
- No i18n, Hebrew, RTL, or `[lang]` routing is introduced.
- No large-scope features are introduced in this patch.

---

## Next up (short term)

1. **Full inline editing on public pages** — Deferred beyond v1.2.1; v1.2.1 only adds lightweight admin shortcuts.
2. **Image uploads polish** — Re-index legacy uploads; optional bulk re-upload tool.
3. **Content seeding** — Real lab data for profiles, projects, and gallery.

---

## Medium term

| Feature | Description |
|---------|-------------|
| ORCID bulk import | Import publication list from ORCID profile |
| Global search expansion | Build on the v1.2.1 search skeleton with broader real results and ranking |
| Advanced publication filters | Build on the v1.2.1 filters with method tags or server-side filtering if needed |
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
- Multilingual, Hebrew, RTL, i18n, or `[lang]` routing work for v1.2.1

---

## How to propose changes

1. Add or adjust an item in this file on `v1.2.1-dev`
2. Note the change in [CHANGELOG.md](CHANGELOG.md) when implemented
3. Add migration steps to [Migration instructions](guides/MIGRATION_INSTRUCTIONS.md) if schema changes
