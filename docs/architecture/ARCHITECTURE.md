# Plant Pathology Lab Website - Architecture Documentation

## System Overview

A Next.js-based lab website with Supabase backend, optimized for:
- Fast public page loads (ISR)
- Non-technical content editing (Supabase UI or custom admin)
- DOI-based publication import (Crossref API)
- Email-based passwordless authentication
- Future i18n support (Hebrew)

---

## Technology Stack

### Frontend
- **Next.js 14+** (App Router, React Server Components)
- **TypeScript** (strict mode)
- **Tailwind CSS** (utility-first styling)
- **shadcn/ui** (accessible component library)

### Backend
- **Supabase** (PostgreSQL database, auth, row-level security)
- **Server Actions** (for mutations)
- **API Routes** (for external integrations like Crossref)

### External APIs
- **Crossref REST API** (DOI metadata)
- **ORCID API** (planned for bulk import)

### Hosting
- **Vercel** (recommended for Next.js)
- **Supabase Cloud** (or self-hosted)

---

## Architecture Patterns

### 1. Incremental Static Regeneration (ISR)

Public pages use ISR with 1-hour revalidation:

```typescript
// app/publications/page.tsx
export const revalidate = 3600 // seconds

export default async function PublicationsPage() {
  const publications = await getPublications() // fetch from DB
  return <PublicationsList publications={publications} />
}
```

**How it works:**
1. First request: Page generates server-side, caches result
2. Subsequent requests (< 1 hour): Serve from cache (instant)
3. After 1 hour: Next request triggers background rebuild
4. On admin edit: `revalidatePath('/publications')` forces immediate rebuild

**Benefits:**
- Static-level performance
- Always fresh within 1 hour
- No full rebuild needed

### 2. Row Level Security (RLS)

Supabase policies enforce access control at database level:

```sql
-- Public can read all publications
CREATE POLICY "Public read access" ON publications FOR SELECT USING (true);

-- Only admins (in allowlist) can write
CREATE POLICY "Admin full access" ON publications FOR ALL
USING (
  auth.email() IN (SELECT email FROM admin_allowlist)
);
```

**Benefits:**
- Security enforced at data layer (can't be bypassed)
- No need for API middleware layer
- Works with direct Supabase client queries

### 3. Server Actions for Mutations

Admin operations use Next.js Server Actions:

```typescript
// lib/actions/publications.ts
'use server'

export async function savePublicationFromDOI(metadata: DOIMetadata) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return { error: 'Not authenticated' }
  
  const { data, error } = await supabase
    .from('publications')
    .insert(/* ... */)
  
  if (!error) revalidatePath('/publications')
  return { data, error }
}
```

**Benefits:**
- Type-safe RPC-style mutations
- Automatic CSRF protection
- Simple error handling
- Direct DB access (no API layer)

### 4. API Route Caching Strategy

External API calls (Crossref) use multi-layer caching:

```typescript
// app/api/doi/route.ts
export async function GET(request) {
  const doi = request.nextUrl.searchParams.get('doi')
  
  // 1. Check Supabase doi_cache table
  const cached = await supabase
    .from('doi_cache')
    .select('metadata')
    .eq('doi', doi)
    .single()
  
  if (cached && !isStale(cached.fetched_at)) {
    return NextResponse.json(cached.metadata)
  }
  
  // 2. Fetch from Crossref
  const metadata = await fetchFromCrossref(doi)
  
  // 3. Update cache
  await supabase.from('doi_cache').upsert({
    doi,
    metadata,
    fetched_at: new Date().toISOString()
  })
  
  return NextResponse.json(metadata)
}
```

**Cache layers:**
1. Supabase `doi_cache` table (30-day TTL)
2. Next.js fetch cache (`next: { revalidate: 2592000 }`)

**Benefits:**
- Fast subsequent lookups
- Respects Crossref rate limits
- Works offline for cached DOIs

---

## Data Model

### Entity Relationship Diagram

```
themes
  ├─ projects (theme_id FK)
  │   └─ project_people (M:M)
  │       └─ people
  └─ publication_themes (M:M)
      └─ publications
          ├─ publication_projects (M:M)
          ├─ publication_pathogens (M:M) → pathogens
          ├─ publication_hosts (M:M) → host_plants
          └─ publication_methods (M:M) → capabilities

news_items
  ├─ linked_project_id (FK)
  └─ linked_publication_id (FK)

admin_allowlist (for access control)
doi_cache (for API response caching)
```

### Key Design Decisions

1. **Normalized relationships:** Many-to-many tables allow flexible tagging
2. **Audit fields:** `created_at`, `updated_at`, `updated_by` on all entities
3. **Soft references:** News items link optionally to projects/publications
4. **Slugs:** URL-friendly identifiers for all content types
5. **JSON fields:** Taxonomy stored as JSONB for flexibility

### People profiles (v1.2-dev)

The `people` table serves as a unified **profile** store:

| `entity_type` | `organization_kind` | Public URL | Listed on `/people` |
|---------------|---------------------|------------|---------------------|
| `person` (with `lab_role`) | — | `/people/[slug]` | Yes (lab roster) |
| `person` (external) | — | `/people/[slug]` | No |
| `organization` | `university` | `/uni/[slug]` | No |
| `organization` | `institution` | `/org/[slug]` | No |

Project links use `project_people` with `relationship_role` (`collaborator`, `acknowledged`, `company_university`, `other_researcher`). URL resolution is centralized in `getProfilePath()` (`lib/constants/people.ts`).

Migrations: `037_expand_people_profiles.sql`, `038_organization_kind.sql`.

---

## Authentication Flow

### Magic Link Login

```mermaid
sequenceDiagram
    User->>+Login Page: Enter email
    Login Page->>+Supabase Auth: signInWithOtp()
    Supabase Auth->>+Email: Send magic link
    Email->>+User: Receive link
    User->>+Callback Route: Click link
    Callback Route->>+Supabase Auth: exchangeCodeForSession()
    Supabase Auth-->>-Callback Route: Session token
    Callback Route->>+Middleware: Set cookie
    Middleware-->>-User: Redirect to /admin
```

### Authorization Check (Middleware)

```typescript
// middleware.ts
export async function middleware(request: NextRequest) {
  const supabase = createServerClient(/* ... */)
  const { data: { user } } = await supabase.auth.getUser()
  
  if (request.nextUrl.pathname.startsWith('/admin')) {
    if (!user) return redirect('/auth/login')
    
    const { data: allowed } = await supabase
      .from('admin_allowlist')
      .select('email')
      .eq('email', user.email)
      .single()
    
    if (!allowed) return redirect('/')
  }
  
  return NextResponse.next()
}
```

**Flow:**
1. Check if authenticated (session cookie)
2. For `/admin/*` routes, check if email in allowlist
3. Redirect to login or home if unauthorized

---

## DOI Import Deep Dive

### Step-by-Step Flow

1. **User enters DOI** in admin panel
2. **Client calls** `/api/doi?doi=10.xxxx/yyyy`
3. **Server validates** DOI format
4. **Server checks cache** (Supabase `doi_cache` table)
5. **If cached (< 30 days):** Return cached metadata
6. **If not cached or stale:**
   - Fetch from Crossref API (with polite pool headers)
   - Parse response (handle missing fields)
   - Sanitize abstract (strip JATS XML)
   - Cache in Supabase
   - Return metadata
7. **Client shows preview** card
8. **User clicks "Save"**
9. **Server Action:**
   - Generate APA citation string
   - Insert into `publications` table
   - Trigger `revalidatePath('/publications')`
10. **Public page updates** within seconds

### Crossref API Details

**Endpoint:** `https://api.crossref.org/works/{DOI}`

**Headers:**
```
User-Agent: PlantPathologyLab/1.0 (mailto:liorgur@gri.org.il)
```

**Response parsing:**
```typescript
{
  message: {
    title: ["Full title here"],
    author: [
      { family: "Cohen", given: "Sarah" },
      { family: "Levi", given: "David" }
    ],
    "container-title": ["Plant Disease"],
    published: { "date-parts": [[2025, 1, 15]] },
    volume: "109",
    page: "234-245",
    abstract: "<jats:p>Abstract with XML tags</jats:p>"
  }
}
```

**Error handling:**
- 404: DOI not found → Show user-friendly message
- 429: Rate limit → Retry with exponential backoff
- 5xx: API error → Cache and retry later

---

## Deployment Architecture

### Recommended Setup

```
┌─────────────────────────────────────┐
│  Vercel Edge Network (CDN)          │
│  - Caches ISR pages globally        │
│  - Serves static assets             │
└───────────────┬─────────────────────┘
                │
┌───────────────▼─────────────────────┐
│  Vercel Serverless Functions        │
│  - Next.js app                      │
│  - API routes                       │
│  - Server Actions                   │
└───────────────┬─────────────────────┘
                │
        ┌───────┴───────┐
        │               │
┌───────▼────────┐ ┌───▼──────────────┐
│ Supabase Cloud │ │ Crossref API     │
│ - PostgreSQL   │ │ - DOI metadata   │
│ - Auth         │ └──────────────────┘
│ - Storage      │
└────────────────┘
```

### Environment Variables

**Production (Vercel):**
```env
NEXT_PUBLIC_SUPABASE_URL=https://xyz.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhb...
SUPABASE_SERVICE_ROLE_KEY=eyJhb... (secret!)
CROSSREF_EMAIL=shamir.lab@example.org
```

**Development (.env.local):**
Same as above, pointing to dev Supabase project

---

## Performance Optimization

### Lighthouse Scores (Target)

- **Performance:** 95+
- **Accessibility:** 100
- **Best Practices:** 95+
- **SEO:** 100

### Strategies

1. **ISR for public pages** → Static performance
2. **Image optimization** → `next/image` with blur placeholders
3. **Font optimization** → Subsets, preload
4. **Code splitting** → Automatic with App Router
5. **Database indexing** → On foreign keys, search fields
6. **Caching headers** → Aggressive for assets

### Monitoring

- **Vercel Analytics** (built-in)
- **Supabase Dashboard** (query performance)
- **Sentry** (optional, for error tracking)

---

## Security Considerations

### Authentication
- ✅ Passwordless (no password leaks)
- ✅ Short-lived magic links (1-hour expiry)
- ✅ Secure session cookies (httpOnly, sameSite)

### Authorization
- ✅ Row Level Security (database enforced)
- ✅ Email allowlist (admin access control)
- ✅ Middleware checks (route protection)

### Data Validation
- ✅ Zod schemas for forms (planned)
- ✅ SQL injection protected (Supabase parameterized queries)
- ✅ XSS protected (React escapes by default)

### API Keys
- ✅ Server-side only (SUPABASE_SERVICE_ROLE_KEY)
- ✅ No secrets in client bundle
- ✅ Environment variables for all credentials

---

## Scalability

### Current Limits (Free Tiers)

- **Vercel:** 100 GB bandwidth/month
- **Supabase:** 500 MB database, 1 GB file storage, 2 GB bandwidth

### Expected Usage (Lab Website)

- **Traffic:** ~1,000 visitors/month → ~10 GB bandwidth
- **Database:** ~100 MB (thousands of publications)
- **File Storage:** ~500 MB (profile photos, project images)

**Verdict:** Free tiers sufficient for years

### Scaling Strategy (if needed)

1. **Upgrade Vercel** ($20/month) → Unlimited bandwidth
2. **Upgrade Supabase** ($25/month) → 8 GB database
3. **Add CDN** (Cloudflare) → Cache images
4. **Database optimization** → Materialized views for complex queries

---

## Future Enhancements

### Phase 2 (Post-Demo)
- Full CRUD forms for all entities
- Image upload with Supabase Storage
- Inline edit buttons on public pages
- ORCID bulk import

### Phase 3
- Hebrew translation (RTL support)
- Advanced search (full-text, faceted)
- Analytics dashboard
- Email notifications (new publications, etc.)

### Phase 4
- Public API for publications data
- RSS feed
- Citation export (BibTeX, RIS)
- Integration with institutional repository

---

## Maintenance

### Regular Tasks
- **Weekly:** Review admin activity logs
- **Monthly:** Check Crossref cache hit rate
- **Quarterly:** Update dependencies (`npm audit fix`)
- **Yearly:** Review and update content

### Backups
- **Supabase:** Automatic daily backups (7-day retention)
- **Manual:** Export database as SQL monthly
- **Code:** Git repository (GitHub)

### Support Contacts
- **Vercel Support:** support@vercel.com
- **Supabase Support:** support@supabase.io
- **Developer:** [your contact]

---

## Appendix: File Structure

```
├── app/                      # Next.js app directory
│   ├── (public)/            # Public routes (ISR enabled)
│   │   ├── page.tsx         # Home
│   │   ├── research/
│   │   ├── publications/
│   │   └── ...
│   ├── admin/               # Admin routes (protected)
│   │   ├── layout.tsx       # Admin shell
│   │   ├── page.tsx         # Dashboard
│   │   ├── publications/
│   │   └── ...
│   ├── api/                 # API routes
│   │   ├── doi/route.ts     # DOI fetch endpoint
│   │   └── ...
│   ├── auth/                # Auth pages
│   │   ├── login/
│   │   └── callback/
│   ├── layout.tsx           # Root layout
│   └── globals.css          # Global styles
├── components/
│   ├── ui/                  # shadcn/ui components
│   ├── layout/              # Header, Footer, Navigation
│   ├── admin/               # Admin components
│   ├── publications/        # Publication components
│   └── shared/              # Reusable components
├── lib/
│   ├── supabase/            # Supabase clients
│   ├── api/                 # External API wrappers
│   ├── db/                  # Database queries
│   ├── actions/             # Server Actions
│   ├── utils/               # Utilities
│   ├── i18n/                # Internationalization
│   └── types/               # TypeScript types
├── supabase/
│   ├── migrations/          # SQL migrations
│   └── seed.sql            # Seed data
├── public/                  # Static assets
├── docs/                    # Documentation
│   ├── PI_DEMO_SCRIPT.md
│   └── ARCHITECTURE.md (this file)
├── middleware.ts            # Auth middleware
├── next.config.js          # Next.js config
├── tailwind.config.ts      # Tailwind config
├── tsconfig.json           # TypeScript config
└── package.json            # Dependencies
```

---

**Last updated:** 2026-02-15  
**Version:** 1.0.0-demo  
**Maintained by:** Development Team
