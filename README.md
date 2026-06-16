# Plant Pathology Lab Website - Concept Demo

A modern, fast, and maintainable website for a Plant Pathology lab at Shamir Research Institute. Built with Next.js, Supabase, and Tailwind CSS.

## Features

- **Fast, Static-First**: Uses Next.js ISR (Incremental Static Regeneration) for public pages
- **Admin CMS**: Edit content through Supabase without Git workflows
- **DOI Import**: Magic import of publications from Crossref by DOI
- **Inline Editing**: Edit buttons appear on content when logged in as admin
- **Email Auth**: Passwordless login via OTP (6-digit code)
- **Accessible**: WCAG 2.1 Level AA compliant
- **I18n Ready**: Structured for future Hebrew translation with RTL support

## Tech Stack

- **Framework**: Next.js 14 (App Router) with TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **Database & Auth**: Supabase (PostgreSQL + Row Level Security)
- **Caching**: ISR with on-demand revalidation
- **External APIs**: Crossref (DOI metadata), ORCID (planned)
A
## Project Structure

```
├── app/                        # Next.js app directory
│   ├── (public)/              # Public pages with ISR
│   ├── admin/                 # Protected admin pages
│   ├── api/                   # API routes (DOI, ORCID)
│   ├── auth/                  # Authentication pages
│   ├── people/[slug]/         # Person profiles
│   ├── uni/[slug]/            # University organization profiles
│   └── org/[slug]/            # Other organization profiles
├── components/
│   ├── ui/                    # shadcn/ui base components
│   ├── layout/                # Header, Footer, Navigation
│   ├── admin/                 # Admin-specific components
│   ├── publications/          # Publication components
│   └── shared/                # Reusable components
├── lib/
│   ├── supabase/              # Supabase clients
│   ├── api/                   # External API utilities (Crossref)
│   ├── db/                    # Database queries
│   ├── utils/                 # Utility functions
│   └── types/                 # TypeScript types
└── supabase/
    ├── full_setup.sql         # Single-file DB setup (fresh installs)
    ├── migrations/            # Incremental schema migrations (001–038)
    └── seed.sql              # Seed data
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Supabase account (free tier works)

### Installation

1. **Clone and install dependencies**:
   ```bash
   npm install
   ```

2. **Set up Supabase**:
   - Create a new Supabase project at [supabase.com](https://supabase.com)
   - Go to Project Settings → API to get your credentials
   - **Option A (fresh install):** Run `supabase/full_setup.sql` once in the SQL Editor
   - **Option B (incremental):** Run migrations 001–038 from `supabase/migrations/` in order
   - Run the seed data from `supabase/seed.sql`

3. **Configure environment variables**:
   ```bash
   cp .env.local.example .env.local
   ```
   
   Edit `.env.local` with your Supabase credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   CROSSREF_EMAIL=your_email@example.org
   ```

4. **Enable Email Authentication in Supabase**:
   - Go to Authentication → Providers
   - Enable "Email" provider
   - Disable password authentication if desired
   - **Configure email template for OTP**: Go to Authentication → Email Templates → Magic Link
     - Replace the template body to send the OTP code instead of a link. **Important:** use `{{ .Token }}` (the numeric OTP) — do NOT use `{{ .TokenHash }}` (that's for links and will produce invalid codes):
     ```
     <h2>One-time login code</h2>
     <p>Your admin login code is: {{ .Token }}</p>
     <p>This code expires in 1 hour.</p>
     ```

5. **Add admin email to allowlist** (or edit `supabase/seed.sql` before running):
   In Supabase SQL Editor:
   ```sql
   INSERT INTO admin_allowlist (email) VALUES ('your-email@example.org');
   ```

6. **Run development server**:
   ```bash
   npm run dev
   ```
   
   Open [http://localhost:3000](http://localhost:3000)

### Verification Steps

1. **Public pages** should load instantly:
   - Home: `/`
   - Projects: `/projects` (formerly `/research` redirects here)
   - Projects: `/projects`
   - People: `/people` (lab roster); profiles at `/people/[slug]`, `/uni/[slug]`, `/org/[slug]`
   - Publications: `/publications`
   - Capabilities: `/capabilities`
   - Join: `/join`
   - News: `/news`
   - Contact: `/contact`

2. **Admin login**:
   - Go to `/auth/login`
   - Enter your allowlisted email and choose session duration (1h or 24h)
   - Click "Send code"
   - Check email for the 6-digit code
   - Enter the code and click "Verify"
   - Should redirect to `/admin`

3. **Test DOI import** (after login):
   - Go to `/admin/publications` (once implemented)
   - Enter a valid DOI (e.g., `10.1038/nature12373`)
   - Click "Fetch Metadata"
   - Should show preview with title, authors, journal, year
   - Click "Save" to add to database
   - Visit `/publications` to see it appear

## Database Schema

### Core Tables

- **themes**: Research themes (Molecular Diagnostics, Biological Control, etc.)
- **projects**: Active and completed research projects
- **people**: Lab members, external person profiles, and organization profiles (`entity_type`, `organization_kind`)
- **publications**: Research publications with DOI support
- **capabilities**: Lab techniques and equipment
- **pathogens**: Plant pathogens studied
- **host_plants**: Host plants in research
- **news_items**: News and announcements

### Junction Tables (Many-to-Many)

- **project_people**: Links projects to profiles with relationship role, title, note, and display order
- **publication_themes**: Links publications to themes
- **publication_projects**: Links publications to projects
- **publication_pathogens**: Tags publications with pathogens
- **publication_hosts**: Tags publications with host plants
- **publication_methods**: Tags publications with methods/capabilities

### Special Tables

- **admin_allowlist**: Email allowlist for admin access
- **doi_cache**: Caches Crossref API responses (30-day TTL)

## Admin Editing Workflow

1. **Login** via magic link at `/auth/login`
2. **Navigate** to admin dashboard at `/admin`
3. **Edit entities** through CRUD forms:
   - Themes: `/admin/themes`
   - Projects: `/admin/projects`
   - People: `/admin/people`
   - Publications: `/admin/publications` (includes DOI import)
   - Capabilities: `/admin/capabilities`
   - News: `/admin/news`
4. **Inline editing**: When logged in, small edit buttons appear on public pages
5. **Changes** trigger automatic revalidation of affected pages

## DOI Import Flow

The "magic moment" feature that fetches publication metadata from DOI:

1. Admin enters DOI in the publications admin panel
2. System validates DOI format (10.xxxx/yyyy)
3. Checks local cache (Supabase `doi_cache` table)
4. If not cached or stale, fetches from Crossref REST API
5. Parses response:
   - Extracts authors, title, journal, year, volume, pages
   - Sanitizes abstract (strips JATS XML tags)
   - Generates APA citation string
6. Shows preview card to admin
7. Admin can edit fields before saving
8. Saves to `publications` table
9. Triggers revalidation of `/publications` page
10. Publication appears on public site within seconds

### Crossref API Notes

- Uses polite pool (faster rate limits) with `CROSSREF_EMAIL` env var
- Responses cached for 30 days
- Graceful handling of missing fields (especially abstract)
- Retries with exponential backoff on failures

## ISR & Revalidation Strategy

### Public Pages (ISR)
```typescript
export const revalidate = 3600 // 1 hour
```

Public pages are statically generated but revalidate every hour. This means:
- First request after 1 hour triggers background rebuild
- All subsequent requests get fresh content
- Pages load instantly (served from cache)

### On-Demand Revalidation

After admin edits, specific paths are revalidated:

```typescript
// Example: After editing a project
revalidatePath('/projects')
revalidatePath('/projects/[slug]')
revalidatePath('/', 'layout') // Home page
```

This ensures changes appear on public site within seconds without full rebuild.

### Admin Pages

Admin pages use `dynamic = 'force-dynamic'` to always fetch fresh data.

## Authentication & Authorization

### Email Magic Link Flow

1. User enters email at `/auth/login`
2. Supabase sends magic link email
3. User clicks link → redirected to `/auth/callback`
4. Callback handler sets session cookie
5. Middleware checks session and redirects to intended page

### Access Control

Row Level Security (RLS) policies in Supabase:

- **Public**: SELECT access on all content tables
- **Admin**: Full CRUD if `auth.email()` IN (SELECT email FROM admin_allowlist)

Middleware also checks allowlist for `/admin/*` routes.

## I18n Architecture (Future-Ready)

Currently English-only, but structured for Hebrew:

1. **Dictionary pattern**: All UI strings in `lib/i18n/dictionaries/en.json`
2. **RTL support**: Using Tailwind `rtl:` variants and `start/end` instead of `left/right`
3. **Font pairing**: Serif (Merriweather) + Sans (Inter) work with both LTR/RTL
4. **Future route**: `[lang]/...` for language parameter

To add Hebrew:
1. Create `lib/i18n/dictionaries/he.json`
2. Update layout to use `[lang]` route param
3. Add `dir={lang === 'he' ? 'rtl' : 'ltr'}` to `<html>`
4. Test all components in RTL mode

## Accessibility

Designed for WCAG 2.1 Level AA compliance:

- **Semantic HTML**: Proper heading hierarchy, landmarks
- **Keyboard navigation**: All interactive elements focusable
- **Focus states**: High-contrast rings (`focus-visible:ring-2`)
- **Color contrast**: 4.5:1 for text, 3:1 for large text
- **Alt text**: All images have descriptive `alt` attributes
- **Forms**: Labels associated, errors linked via `aria-describedby`
- **Skip links**: Available for keyboard users

Run accessibility audit:
```bash
# Install axe DevTools extension in browser
# Or use Lighthouse in Chrome DevTools
```

## Development

### Adding a New Entity Type

1. **Schema**: Add table in new migration
2. **Types**: Regenerate types or update manually
3. **Queries**: Add query functions in `lib/db/queries.ts`
4. **Admin forms**: Create CRUD pages in `app/admin/[entity]/`
5. **Public page**: Create display page in `app/[entity]/`
6. **RLS policies**: Add in migration

### Adding shadcn/ui Components

```bash
npx shadcn@latest add [component-name]
```

Components are added to `components/ui/` and can be imported:
```typescript
import { Button } from '@/components/ui/button'
```

### Database Migrations

1. Create new file in `supabase/migrations/`
2. Number sequentially (002, 003, etc.)
3. Run in Supabase SQL Editor
4. Regenerate types if schema changed

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

Vercel automatically:
- Runs `npm run build`
- Sets up ISR caching
- Provides preview deployments

### Environment Variables for Production

All from `.env.local.example` plus:
- `NODE_ENV=production`

### Database Setup for Web Hosting

On your Supabase project (or hosting database), run in this order:

1. **Schema – choose one:**
   - **Fresh install:** Run `supabase/full_setup.sql` once in the SQL Editor
   - **Incremental:** Run each file in `supabase/migrations/` in order (001 → 038)
2. **Seed** – Run `supabase/seed.sql` once (replace `admin@shamir.example.org` with your admin email first)

Or use Supabase CLI: `supabase db push` (migrations), then run `seed.sql` manually.

## Troubleshooting

### "Invalid DOI format" error
- Ensure DOI follows pattern: `10.xxxx/yyyy`
- Try with `https://doi.org/` prefix removed

### Admin login not working
- Check email is in `admin_allowlist` table
- Verify Supabase email provider is enabled
- Check spam folder for magic link

### "Could not find the 'image_url' column of 'capabilities'" error
- Run migrations 004, 007, and 009 in the Supabase SQL Editor
- Migration 009 ensures image columns exist on capabilities

### Pages not updating after edit
- Check revalidation is called in server actions
- Clear browser cache
- Check ISR timing (may take up to revalidate interval)

### Crossref API errors
- Verify `CROSSREF_EMAIL` is set
- Check API status at https://status.crossref.org
- Review rate limits (polite pool: 50 req/sec)

## Documentation

- **`docs/CHANGELOG.md`** – Version history
- **`docs/ROADMAP.md`** – Planned and completed features
- **`docs/guides/PI_DEMO_SCRIPT.md`** – Guided walkthrough of all features
- **`docs/architecture/ARCHITECTURE.md`** – System architecture overview
- **`docs/guides/QUICKSTART.md`** – 5-minute setup guide
- **`docs/guides/MIGRATION_INSTRUCTIONS.md`** – Database migrations (including 037–038 people profiles)
- **`docs/`** – Additional implementation notes and summaries

## License

Proprietary - Shamir Research Institute

## Support

Contact: liorgur@gri.org.il
