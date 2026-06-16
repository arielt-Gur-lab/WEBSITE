# Database Migration Instructions

**Versioning:** Production = `main`. Current development = `v1.2-dev` (opened after v1.12 merged to main).

**IMPORTANT:** You must run these migrations before the new visual features will work properly.

## Quick Start

### Option 1: Using SQL Editor in Supabase Dashboard (Recommended)

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project
3. Click **SQL Editor** in the left sidebar
4. Click **New Query**
5. Copy and paste the contents of each migration file below (in order)
6. Click **Run** for each one

---

### Migration 1: Add News Images

**File:** `supabase/migrations/003_add_news_images.sql`

```sql
-- Add image_url column to news_items table
ALTER TABLE news_items ADD COLUMN IF NOT EXISTS image_url TEXT;

COMMENT ON COLUMN news_items.image_url IS 'Thumbnail or featured image URL for the news item';
```

**Expected Result:** `Success. No rows returned`

---

### Migration 2: Add Capabilities Images

**File:** `supabase/migrations/004_add_capabilities_images.sql`

```sql
-- Add image_url column to capabilities table
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS image_url TEXT;

COMMENT ON COLUMN capabilities.image_url IS 'Image showing the technique, equipment, or method in action';
```

**Expected Result:** `Success. No rows returned`

---

### Migration 3: Create Gallery Table

**File:** `supabase/migrations/005_create_gallery.sql`

```sql
-- Create gallery_images table for lab photos
CREATE TABLE gallery_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  thumbnail_url TEXT,
  category TEXT DEFAULT 'general', -- 'lab_events', 'field_work', 'team_photos', 'equipment', 'general'
  taken_date DATE,
  photographer TEXT,
  tags TEXT[],
  display_order INT DEFAULT 0,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by UUID REFERENCES auth.users(id)
);

-- Indexes for performance
CREATE INDEX idx_gallery_category ON gallery_images(category);
CREATE INDEX idx_gallery_featured ON gallery_images(is_featured);
CREATE INDEX idx_gallery_date ON gallery_images(taken_date DESC NULLS LAST);
CREATE INDEX idx_gallery_order ON gallery_images(display_order);

-- RLS Policies
ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view gallery images"
  ON gallery_images FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage gallery images"
  ON gallery_images FOR ALL
  USING (
    auth.email() IN (SELECT email FROM admin_allowlist)
  );
```

**Expected Result:** `Success. No rows returned`

---

### Option 2: Using Supabase CLI

If you have the Supabase CLI installed:

```bash
# Navigate to project directory
cd "c:\Users\Ariel\OneDrive\Desktop\Gur Lab\Website\V1"

# Link to your project (first time only)
supabase link --project-ref YOUR_PROJECT_REF

# Apply all pending migrations
supabase db push
```

---

## Verification

After running all migrations, verify they were successful:

### Check Tables

Run this query in SQL Editor:

```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'news_items' 
  AND column_name = 'image_url';

SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'capabilities' 
  AND column_name = 'image_url';

SELECT table_name 
FROM information_schema.tables 
WHERE table_name = 'gallery_images';
```

**Expected Results:**
- `news_items.image_url` exists (type: text)
- `capabilities.image_url` exists (type: text)
- `gallery_images` table exists

### Check RLS Policies

```sql
SELECT tablename, policyname 
FROM pg_policies 
WHERE tablename = 'gallery_images';
```

**Expected Results:**
- "Public can view gallery images"
- "Admins can manage gallery images"

---

## Test the Features

1. **Start Dev Server:**
   ```bash
   npm run dev
   ```

2. **Login as Admin:**
   - Go to http://localhost:3000/auth/login
   - Login with your admin email

3. **Test Admin Interfaces:**
   - `/admin/projects` - Add image URL to a project
   - `/admin/news` - Add image URL to a news item
   - `/admin/capabilities` - Add image URL to a capability
   - `/admin/gallery` - Create a new gallery image

4. **View Public Pages:**
   - `/` (Home) - See hero image and enhanced cards
   - `/projects` - See project images
   - `/news` - See news images
   - `/capabilities` - See gallery layout
   - `/gallery` - Browse gallery with lightbox

---

## Troubleshooting

### Issue: "relation does not exist"
**Solution:** Migration didn't run. Re-run the SQL in SQL Editor.

### Issue: "permission denied"
**Solution:** RLS policies not created. Run migration 3 again.

### Issue: Images not showing in admin
**Solution:** Check that you're logged in and the table columns were added.

### Issue: Public pages showing errors
**Solution:** Make sure all 3 migrations ran successfully. Check browser console for errors.

---

## Rollback (If Needed)

To undo the migrations:

```sql
-- Remove gallery table
DROP TABLE IF EXISTS gallery_images CASCADE;

-- Remove image columns
ALTER TABLE news_items DROP COLUMN IF EXISTS image_url;
ALTER TABLE capabilities DROP COLUMN IF EXISTS image_url;
```

---

## Enabling admin roles (עוזר מנהל / שותף מעבדה) — v1.12

To use assistant admin and lab partner roles (and avoid "Could not find the 'role' column" / schema cache errors):

1. **Run migration 031** (or the migration that adds the `role` column to `admin_allowlist`), e.g. via Supabase Dashboard → SQL Editor, or `supabase db push`.
2. **Reload PostgREST schema cache** — in SQL Editor run:
   ```sql
   NOTIFY pgrst, 'reload schema';
   ```
3. **Migration 032 is optional** — it creates an event trigger that requires superuser privileges and usually **cannot** run on Supabase hosted. If it fails or is skipped, that is expected. After **every** migration that adds columns, run manually in SQL Editor:
   ```sql
   NOTIFY pgrst, 'reload schema';
   ```

## Gallery project link (project_id on gallery_images) — v1.12

If you see **"Could not find the 'project_id' column of 'gallery_images' in the schema cache"**:

1. Run migration **034** (`034_ensure_gallery_project_id.sql`) or **026** in SQL Editor.
2. Run `NOTIFY pgrst, 'reload schema';` (included at the end of 034/026 if you paste the full file).

## Uploaded images picker (Choose Image) — v1.12

For uploaded images to appear in the admin **Choose Image** list:

1. Run migration **033** (uploads storage bucket) if not already applied.
2. Run migration **036** (`036_uploaded_images.sql`) — creates the `uploaded_images` index table.
3. `NOTIFY pgrst, 'reload schema';` is included at the end of 036.

New uploads are indexed automatically. Older uploads that were never saved to any content row will not appear until re-uploaded.

---

## People profiles expansion — v1.2-dev

Run **after** migrations 027–031 if you use admin roles and project-scoped edit access.

### Migration 037: Person/organization profiles and project relationships

**File:** `supabase/migrations/037_expand_people_profiles.sql`

Adds:

- `people.entity_type` (`person` | `organization`) and `display_name`
- `project_people` relationship fields: `relationship_role`, `relationship_title`, `relationship_note`, `display_order`
- RLS policies on `project_people` (includes admin-role helpers if missing from 027/028)

**Expected result:** `Success` (or no error on idempotent re-run)

### Migration 038: Organization kind (`/uni` vs `/org`)

**File:** `supabase/migrations/038_organization_kind.sql`

```sql
-- Distinguish universities from other organizations for public URL paths (/uni vs /org)

DO $migration$
BEGIN
  CREATE TYPE organization_kind AS ENUM ('university', 'institution');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END;
$migration$;

ALTER TABLE people
  ADD COLUMN IF NOT EXISTS organization_kind organization_kind;

UPDATE people
SET organization_kind = 'institution'
WHERE entity_type = 'organization' AND organization_kind IS NULL;
```

**After both migrations**, reload PostgREST schema:

```sql
NOTIFY pgrst, 'reload schema';
```

### Verification

```sql
SELECT column_name, data_type, udt_name
FROM information_schema.columns
WHERE table_name = 'people'
  AND column_name IN ('entity_type', 'display_name', 'organization_kind');

SELECT column_name
FROM information_schema.columns
WHERE table_name = 'project_people'
  AND column_name = 'relationship_role';
```

Set universities in admin (`/admin/people`) to **University** so they appear at `/uni/[slug]`; other organizations use `/org/[slug]`.

---

## Hero button after `/research` removal — v1.2-dev

If the home hero "Our Research" button still links to `/research`:

1. Run migration **039** (`039_hero_button_research_redirect.sql`) — updates `site_settings.hero_button_1_href` to `/projects`
2. The app also serves a permanent redirect: `/research` → `/projects` (`next.config.js`)

---

## External collaborator profiles — v1.2.1

Run migration **040** (`040_external_collaborators.sql`) after migrations **037–039**.

This migration:

- Adds `people.affiliation_id`, an optional link from an external person to a university organization.
- Allows person profiles with `lab_role = NULL` and `joined_year = NULL`.
- Keeps `/people` as the lab roster by treating only people with `lab_role` as lab members.

After running the migration, reload the PostgREST schema cache:

```sql
NOTIFY pgrst, 'reload schema';
```

Admin workflow:

1. Create the university first in `/admin/people` using **Add Organization** and **Organization type: University**.
2. Use **Add External Collaborator** to create the person profile.
3. Select the university in **University affiliation**.
4. Link the collaborator to projects from the project edit page with relationship role **Collaborator**.

Verification:

```sql
SELECT column_name
FROM information_schema.columns
WHERE table_name = 'people'
  AND column_name = 'affiliation_id';
```

External collaborators should appear on `/collaborators`, not `/people`.

---

## Next Steps

Once migrations are applied:

1. Add image URLs to your existing data (projects, news, capabilities)
2. Create gallery images for your lab
3. Test the lightbox on the gallery page
4. Enjoy your new visual website! 🎨

Need help? Check `VISUAL_OVERHAUL_COMPLETE.md` for full implementation details.
