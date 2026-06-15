# People Profiles Expansion — Complete

**Version:** v1.2-dev  
**Migrations:** `037_expand_people_profiles.sql`, `038_organization_kind.sql`  
**Status:** Implemented

---

## Summary

The People feature was expanded from “lab members only” into reusable **profiles** that can represent individual people or organizations, linked to projects with explicit **relationship roles**. Public URLs differ by entity type and organization kind.

---

## Database (037)

- `profile_entity_type` enum: `person`, `organization`
- `relationship_role` enum on `project_people`: `collaborator`, `acknowledged`, `company_university`, `other_researcher`
- `people.entity_type`, `people.display_name` (required for organizations)
- Person-only columns (`first_name`, `last_name`, `lab_role`, `joined_year`) nullable when `entity_type = 'organization'`
- `project_people`: `relationship_role`, `relationship_title`, `relationship_note`, `display_order`
- RLS on `project_people` (with self-contained admin-role helper setup)

## Database (038)

- `organization_kind` enum: `university`, `institution`
- `people.organization_kind` — defaults existing organizations to `institution`

---

## Public routes

| Profile | Condition | URL |
|---------|-----------|-----|
| Lab person | `entity_type = person` | `/people/[slug]` |
| University | `entity_type = organization`, `organization_kind = university` | `/uni/[slug]` |
| Institution / company | `entity_type = organization`, `organization_kind = institution` | `/org/[slug]` |

- `/people` — lab roster only (`isLabStaffMember`: person with `lab_role`)
- Sitemap emits paths via `getProfilePath()`

---

## Admin

- **`/admin/people`** — Create/edit person or organization; organization type selector for orgs
- **`/admin/projects/[id]/edit`** — Relationship editor: pick profile, role, optional title/note/order
- Export/import schema updated for new fields

---

## Key files

- `lib/constants/people.ts` — types, labels, `getProfilePath`, `isLabStaffMember`
- `components/people/PersonDialog.tsx`, `PeopleClient.tsx`, `ProfilePageView.tsx`, `ProfileContactLinks.tsx`
- `app/people/[slug]/page.tsx`, `app/uni/[slug]/page.tsx`, `app/org/[slug]/page.tsx`
- `lib/actions/people.ts`, `lib/schemas/server-actions.ts`, `lib/export-import/schema.ts`

---

## Deploy checklist

1. Run `037_expand_people_profiles.sql` in Supabase SQL Editor
2. Run `038_organization_kind.sql`
3. `NOTIFY pgrst, 'reload schema';`
4. In admin, set organization type for existing university profiles
5. Verify `/people/[slug]`, `/uni/[slug]`, `/org/[slug]` and project page links
