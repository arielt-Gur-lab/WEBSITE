# PI Demo Script - Plant Pathology Lab Website

**Duration:** 3-5 minutes  
**Goal:** Demonstrate technical feasibility and UX of the concept demo

---

## Setup Before Demo

1. Ensure dev server is running: `npm run dev`
2. Have localhost:3000 open in browser
3. Have Supabase dashboard open in another tab (optional)
4. Clear browser cache for fresh load experience
5. Be logged in as admin (magic link ready if needed)

---

## Part 1: Public Experience (90 seconds)

### Navigate Public Pages

**Script:** "Let me show you the public-facing website first. This is what visitors see."

1. **Home page** (localhost:3000)
   - Point out clean, academic aesthetic
   - Generous whitespace, professional typography
   - Three featured research themes
   - Recent publications section
   - Latest news

2. **Publications page** (/publications)
   - *Key point:* "This page loads instantly - it's statically generated but updates automatically."
   - Demonstrate search: Type "Fusarium" → filters in real-time
   - Demonstrate year filter: Select "2025" → shows only 2025 pubs
   - Click DOI link → opens to publisher
   - *Technical note:* "All this data comes from Supabase, but the page is cached for performance."

3. **People page** (/people)
   - Show current lab members (roster only — not external collaborators)
   - Scroll to Alumni section
   - Open a person profile (`/people/[slug]`) — bio, contact links, related projects
   - *Optional:* Open a linked university (`/uni/…`) or organization (`/org/…`) from a project page

4. **Projects page** (/projects)
   - Active projects with status badges
   - Linked themes and collaborators (grouped by relationship role on project detail)

**Key Message:** "Public pages are fast, SEO-friendly, and feel static - but content can update without rebuilding the entire site."

---

## Part 2: Admin Experience (90 seconds)

### Admin Login

**Script:** "Now let me show you the admin panel - this is where lab members can update content without touching code."

1. **Navigate to admin** (/auth/login)
   - Enter admin email (one that's in allowlist)
   - Click "Send Magic Link"
   - *Either:*
     - Check email and click link (if email works)
     - *OR explain:* "In production, you'd receive an email with a secure link. For this demo, I'll navigate directly."

2. **Admin Dashboard** (/admin)
   - Show entity counts (themes, projects, people, publications)
   - "This is the command center - quick access to all content types"
   - Point out clean navigation

### DOI Import: The Magic Moment

**Script:** "Here's the flagship feature - importing publications by DOI. This is what makes this system special."

3. **Navigate to Publications admin** (/admin/publications)
   - Scroll to DOI Import section
   - Enter a real DOI: `10.1038/nature12373`
   - Click "Fetch Metadata"
   
   **While loading:** "The system is contacting Crossref's API to fetch all publication metadata..."
   
   **When preview appears:**
   - "Look - it automatically extracted: title, authors, journal, year, volume, pages, and abstract"
   - "The abstract was in JATS XML format - we stripped the tags automatically"
   - "A formatted citation string is generated following APA style"
   - Click "Save Publication"
   
   **After saving:**
   - "This triggers automatic revalidation of the publications page"
   - Navigate to /publications
   - "And there it is - live on the public site within seconds"

**Key Message:** "No copying and pasting from PDFs. No formatting citations manually. Just paste a DOI."

---

## Part 3: Technical Deep Dive (60 seconds)

### Show the Architecture

**Script:** "Let me quickly show you what's happening under the hood."

1. **Open Supabase dashboard** (optional)
   - Show `publications` table with new entry
   - Point out `doi_cache` table → "We cache Crossref responses for 30 days"
   - Show RLS policies → "Public can read, only admins can write"

2. **Back to admin dashboard**
   - Navigate through other sections (themes, projects, people, capabilities, news)
   - "All CRUD interfaces are complete - themes, projects, people, publications, capabilities, and news items"
   - **People admin:** person or organization profiles; universities vs institutions set URL path
   - **Project edit:** relationship editor — attach profiles with roles (collaborator, acknowledged, etc.)
   - "Admin can manage lab techniques and capabilities through simple forms"
   - "News and announcements can be published with scheduled dates"
   - "The structure is consistent across all modules"

3. **Performance check** (optional)
   - Open DevTools → Network tab
   - Reload /publications page
   - Point out load time < 1 second
   - "This is ISR in action - static performance with dynamic content"

**Key Message:** "The hard technical problems are solved: DOI fetching, caching, auth, real-time updates. The rest is form-building."

---

## Part 4: Future Vision (30 seconds)

**Script:** "Here's where this goes next:"

- **ORCID integration:** "Same magic import experience, but for an entire researcher's publication list"
- **Hebrew/RTL support:** "The i18n structure is already in place - just need translations"
- **Inline editing:** "Edit buttons on public pages that take you straight to the right admin form"
- **Analytics:** "Track which publications get the most views"

See [ROADMAP.md](../ROADMAP.md) for the full prioritized list.

**Key Message:** "Core CMS, DOI import, gallery, network view, and people/org profiles are complete. Remaining items are enhancement and polish."

---

## Closing

**Script:** "So to summarize:"

1. ✅ **Fast public pages** - ISR gives you static performance with dynamic content
2. ✅ **No Git workflow** - Edit in Supabase, see changes instantly
3. ✅ **DOI magic** - Import publications in seconds with one click
4. ✅ **Secure** - Email magic link auth, row-level security
5. ✅ **Scalable** - Add Hebrew, ORCID, more features without architectural changes

"This is a solid foundation for a production lab website. The core technical risks are retired. What questions do you have?"

---

## Backup: Common Questions

**Q: How much does this cost to run?**
A: On Vercel + Supabase free tiers: $0/month for a lab website. Paid tiers: ~$20-40/month if you exceed free limits (unlikely).

**Q: Can we self-host?**
A: Yes. Next.js runs on any Node.js server, Supabase can be self-hosted with Docker.

**Q: What if Crossref API goes down?**
A: We cache responses for 30 days. Plus, you can still add publications manually.

**Q: How hard is Hebrew translation?**
A: The structure is ready. A translator provides strings, we paste into he.json, add language switcher. ~1-2 days.

**Q: Can we import our existing publication list?**
A: Yes. Write a script that calls the DOI API for each publication, or bulk import via Supabase SQL.

**Q: What about backups?**
A: Supabase does automatic daily backups (retained 7 days). Easy to export entire database as SQL.

---

## Technical Notes for PI

- **ISR Revalidation:** Public pages update every hour automatically, plus on-demand after admin edits
- **Caching Strategy:** Crossref responses cached 30 days, Next.js pages cached with ISR
- **Security:** Row Level Security in Supabase, middleware checks for admin routes
- **Type Safety:** Full TypeScript coverage, auto-generated types from Supabase schema
- **Accessibility:** Semantic HTML, keyboard navigation, ARIA labels, contrast-compliant colors
- **SEO:** Static pages are fully crawlable, metadata configurable per page

---

## Files to Show (if asked)

1. **Database schema:** `supabase/migrations/001_initial_schema.sql` → ~300 lines, all entities
2. **DOI API route:** `app/api/doi/route.ts` → clean 30-line implementation
3. **Publications page:** `app/publications/page.tsx` → simple server component
4. **Middleware:** `middleware.ts` → auth check in 20 lines

**Show these to demonstrate code quality and maintainability.**
