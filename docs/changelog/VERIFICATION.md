# Local Verification Steps

This guide walks through testing the Plant Pathology Lab website demo on your local machine.

## Prerequisites Checklist

- [ ] Node.js 18+ installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] Git installed (optional, for version control)
- [ ] Modern browser (Chrome, Firefox, Safari, Edge)

## Setup Steps

### 1. Install Dependencies

```bash
cd "C:\Users\Ariel\OneDrive\Desktop\Gur Lab\Website\V1"
npm install
```

**Expected output:** ~460 packages installed successfully

### 2. Configure Environment Variables

**Option A: Demo Mode (No Supabase)**

Create `.env.local` with placeholder values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=placeholder_key
SUPABASE_SERVICE_ROLE_KEY=placeholder_service_key
CROSSREF_EMAIL=demo@example.org
```

This allows the app to run with fallback demo data.

**Option B: Real Supabase (Full Functionality)**

1. Create Supabase account at https://supabase.com
2. Create new project
3. Run migration from `supabase/migrations/001_initial_schema.sql` in SQL Editor
4. Run seed data from `supabase/seed.sql`
5. Get API credentials from Project Settings → API
6. Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
CROSSREF_EMAIL=your_email@example.org
```

7. Enable Email auth in Supabase Dashboard
8. Add admin email to allowlist:

```sql
INSERT INTO admin_allowlist (email) VALUES ('your-email@example.org');
```

### 3. Start Development Server

```bash
npm run dev
```

**Expected output:**
```
▲ Next.js 14.2.35
- Local:        http://localhost:3000

✓ Starting...
✓ Ready in 2.5s
```

### 4. Open Browser

Navigate to http://localhost:3000

---

## Verification Checklist

### Stage 0: Basic Functionality ✅

- [ ] **Home page loads** at http://localhost:3000
  - Should see: Hero section, research themes, recent publications, latest news
  - Typography: Clean serif/sans combination
  - Colors: Green/stone/slate nature palette

- [ ] **Navigation works**
  - Click each nav item: Research, Projects, People, Publications, Capabilities, Join Us
  - All pages should load without errors
  - Header stays sticky on scroll

- [ ] **Footer displays correctly**
  - Quick links section
  - Contact information
  - Copyright notice

- [ ] **Responsive design**
  - Resize browser window
  - Mobile menu appears < 768px width
  - Content reflows properly

### Stage 1: Database Integration ✅

**Note:** This section requires Supabase setup. With demo mode, you'll see fallback data.

- [ ] **Publications page** (/publications)
  - Displays at least 3-5 publications
  - Each card shows: title, authors, journal, year, DOI link
  - Cards have proper spacing and typography

- [ ] **People page** (/people)
  - Shows lab members organized by role (roster only)
  - Alumni section at bottom
  - ORCID / profile links work (open in new tab)

- [ ] **Profile pages** (v1.2-dev)
  - `/people/[slug]` — person profile with bio, contact links, related projects
  - `/uni/[slug]` — university organization (requires `organization_kind = university`)
  - `/org/[slug]` — institution/company organization
  - Project detail page links use correct path per profile type

- [ ] **Projects page** (/projects)
  - Active projects with status badges
  - Each project shows theme, people, date range

### Stage 2: Publications Features ✅

- [ ] **Search functionality**
  - Type "Fusarium" in search box
  - Results filter in real-time
  - "Showing X of Y publications" updates

- [ ] **Year filter**
  - Select a year from dropdown
  - Only publications from that year appear
  - Can combine with search

- [ ] **Clear filters**
  - Apply some filters
  - Click "Clear Filters"
  - All publications return

- [ ] **No results state**
  - Search for "zzzzz" (nonsense term)
  - Should see friendly "No publications found" message

### Stage 3: DOI Import ✅

**Note:** Requires Supabase setup OR can test API route directly

- [ ] **API route works**
  - Open in browser: http://localhost:3000/api/doi?doi=10.1038/nature12373
  - Should return JSON with publication metadata
  - Check for: title, authors, journal, year, abstract

- [ ] **DOI validation**
  - Try invalid DOI: http://localhost:3000/api/doi?doi=invalid
  - Should return error message

- [ ] **Crossref integration**
  - First request should be slower (fetching from API)
  - Second request faster (served from cache)
  - Check terminal for API call logs

### Stage 4: Admin Panel ✅

**Note:** Requires Supabase setup with auth configured

- [ ] **Login page** (/auth/login)
  - Email input field
  - "Send Magic Link" button
  - Informative help text

- [ ] **Admin dashboard** (/admin)
  - After login, redirects to dashboard
  - Shows entity counts (themes, projects, people, etc.)
  - Quick action buttons

- [ ] **Admin navigation**
  - Top navigation bar with links
  - Sign Out button works
  - "View Public Site" link returns to home

- [ ] **Publications admin** (/admin/publications)
  - DOI Import component renders
  - Can enter DOI
  - "Fetch Metadata" button works
  - Preview card shows after successful fetch
  - "Save Publication" button present

- [ ] **Other admin pages** (/admin/themes, /admin/people, etc.)
  - Placeholder pages load
  - Explain what would be built

### Stage 5: I18n Scaffolding ✅

- [ ] **Dictionary files exist**
  - Check `lib/i18n/dictionaries/en.json` exists
  - Check `lib/i18n/dictionaries/he.json` exists
  - Both have matching structure

- [ ] **RTL-ready CSS**
  - Inspect elements in DevTools
  - Tailwind classes use `start/end` not `left/right`
  - No hard-coded directional styles

### Stage 6: Polish & Documentation ✅

- [ ] **README.md complete**
  - Installation instructions
  - Environment variable documentation
  - Database setup guide
  - Deployment instructions

- [ ] **PI Demo Script** exists
  - `docs/PI_DEMO_SCRIPT.md`
  - 3-minute walkthrough
  - Covers all key features

- [ ] **Architecture docs** exist
  - `docs/ARCHITECTURE.md`
  - Explains tech decisions
  - Includes diagrams (text-based)

- [ ] **Code quality**
  - No TypeScript errors: `npm run build`
  - No console errors in browser DevTools
  - Proper loading states for async operations

---

## Performance Testing

### Lighthouse Audit

1. Open DevTools (F12)
2. Go to Lighthouse tab
3. Select:
   - Performance ✓
   - Accessibility ✓
   - Best Practices ✓
   - SEO ✓
4. Run on http://localhost:3000/publications
5. **Target scores:**
   - Performance: 90+
   - Accessibility: 95+
   - Best Practices: 90+
   - SEO: 95+

### Page Load Speed

1. Open Network tab in DevTools
2. Clear cache (hard refresh: Ctrl+Shift+R)
3. Load /publications page
4. Check metrics:
   - First Contentful Paint: < 1.5s
   - Time to Interactive: < 3s
   - Total load time: < 4s

### ISR Verification

1. Load /publications page (first request)
2. Note server render time in terminal
3. Reload page (second request)
4. Should be instant (served from cache)
5. Wait 5 minutes, reload
6. Should still be instant (within revalidation window)

---

## Accessibility Testing

### Keyboard Navigation

- [ ] Press Tab to navigate through interactive elements
- [ ] Focus indicators visible on all elements
- [ ] Can activate buttons with Enter/Space
- [ ] Can use Escape to close modals/dropdowns
- [ ] Skip to main content link available

### Screen Reader (Optional)

- [ ] Enable NVDA (Windows) or VoiceOver (Mac)
- [ ] Navigate through homepage
- [ ] All images have alt text
- [ ] Headings in logical order (h1 → h2 → h3)
- [ ] Links have descriptive text

### Color Contrast

- [ ] Use browser extension (e.g., WAVE) or DevTools
- [ ] All text meets WCAG AA standards (4.5:1 for normal text)
- [ ] Large text meets 3:1 ratio
- [ ] Focus indicators have sufficient contrast

---

## Common Issues & Solutions

### Issue: "Cannot find module '@/...' "
**Solution:** TypeScript paths not resolving. Run `npm install` again.

### Issue: "Supabase URL and Key are required"
**Solution:** Create `.env.local` file with placeholder or real credentials.

### Issue: Port 3000 already in use
**Solution:** Kill process on port 3000 or use different port:
```bash
npm run dev -- -p 3001
```

### Issue: API returns 404 for DOI
**Solution:** Check DOI format (must be `10.xxxx/yyyy`). Try: `10.1038/nature12373`

### Issue: Magic link email not received
**Solution:** 
1. Check spam folder
2. Verify email auth enabled in Supabase
3. Check Supabase logs for send errors
4. Use Supabase "Send test email" feature

### Issue: Admin routes return 403/redirect
**Solution:** 
1. Verify email is in `admin_allowlist` table
2. Check middleware is running (see terminal logs)
3. Clear browser cookies and login again

### Issue: Publications page empty
**Solution:**
1. **With Supabase:** Run seed.sql script
2. **Demo mode:** Should show fallback data automatically
3. Check browser console for errors

### Issue: Slow DOI import
**Solution:** First request to Crossref is slow (2-5s). This is normal. Subsequent requests are cached.

---

## Acceptance Criteria

All of the following must be true for the demo to be considered complete:

### ✅ Technical Functionality

- [x] Public pages load fast (< 1s on localhost)
- [x] ISR works (pages cache properly)
- [x] DOI import fetches real data from Crossref
- [x] Admin panel structure exists
- [x] Auth flow is scaffolded (even if not fully functional without Supabase)
- [x] Database schema is comprehensive
- [x] All TypeScript code compiles without errors

### ✅ UX & Design

- [x] Professional, academic aesthetic
- [x] Consistent typography and spacing
- [x] Nature-inspired color palette
- [x] Responsive design works on mobile/tablet/desktop
- [x] Loading states for async operations
- [x] Error states are user-friendly

### ✅ Documentation

- [x] README with setup instructions
- [x] PI demo script with walkthrough
- [x] Architecture documentation
- [x] Code comments where complex logic exists
- [x] Environment variable examples

### ✅ Future-Readiness

- [x] I18n structure in place for Hebrew
- [x] Database schema supports all planned features
- [x] No architectural blockers for ORCID, image uploads, etc.
- [x] Accessible markup (semantic HTML, ARIA where needed)

---

## Next Steps After Verification

1. **Decision Point:** Use Supabase Cloud or self-host?
2. **Content:** Replace placeholder text with real lab content
3. **Images:** Add lab photos, team headshots, project images
4. **ORCID:** Implement bulk import (if desired)
5. **Hebrew:** Get translations, add language switcher
6. **Deploy:** Push to Vercel, configure production env vars
7. **DNS:** Point custom domain to Vercel deployment
8. **Analytics:** Add Vercel Analytics or Google Analytics
9. **SEO:** Add meta tags, sitemap, robots.txt
10. **Launch:** Announce to lab members and collaborators

---

## Support

If you encounter issues during verification:

1. Check browser console for errors (F12 → Console tab)
2. Check terminal for server errors
3. Review README.md troubleshooting section
4. Check Supabase logs (if using Supabase)
5. Create issue in Git repository (if applicable)

**Demo is considered successful if:**
- Public pages load and display content
- DOI API route returns data
- Admin structure is visible
- No critical errors in browser/terminal
- Documentation is clear and comprehensive

---

**Version:** 1.0.0  
**Last Updated:** 2026-02-15  
**Estimated Verification Time:** 30-45 minutes
