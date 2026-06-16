# Quick Start Guide

Get the Plant Pathology Lab website running in 5 minutes.

## Option 1: Demo Mode (No Database Required)

Perfect for exploring the UI and structure without setting up Supabase.

### Steps

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create environment file**
   ```bash
   # Copy the example
   cp .env.local.example .env.local
   
   # Or create .env.local manually with these placeholders:
   NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=placeholder_key
   SUPABASE_SERVICE_ROLE_KEY=placeholder_service_key
   CROSSREF_EMAIL=demo@example.org
   ```

3. **Start the server**
   ```bash
   npm run dev
   ```

4. **Open browser**
   ```
   http://localhost:3000
   ```

### What Works in Demo Mode
- ✅ All public pages load with placeholder content
- ✅ Search and filters work (client-side)
- ✅ DOI API endpoint works (if CROSSREF_EMAIL is valid)
- ✅ Admin UI structure visible
- ❌ Database queries fallback to demo data
- ❌ Authentication won't work
- ❌ Can't save publications

---

## Option 2: Full Setup (With Supabase)

Get everything working including database, auth, and saving.

### Steps

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create Supabase project**
   - Go to https://supabase.com
   - Sign up / log in
   - Click "New Project"
   - Choose organization, name, password, region
   - Wait 2 minutes for project to provision

3. **Run database migrations**
   - **Recommended:** `supabase db push` from the project root (applies 001–038)
   - **Or** in SQL Editor: run each file in `supabase/migrations/` in order, or use `supabase/full_setup.sql` for a fresh database
   - **Upgrading an existing DB:** see [MIGRATION_INSTRUCTIONS.md](MIGRATION_INSTRUCTIONS.md) (e.g. 037–038 for people profiles)

4. **Run seed data**
   - In SQL Editor, click "New Query"
   - Copy/paste contents of `supabase/seed.sql`
   - Click "Run"
   - Should see "Success" (may take 10-15 seconds)

5. **Enable Email authentication**
   - Go to Authentication → Providers
   - Enable "Email"
   - Enable "Confirm email" = OFF (for easier testing)
   - Enable "Secure email change" = ON
   - Save

6. **CRITICAL - Fix RLS Policy**
   - In SQL Editor, run:
   ```sql
   DROP POLICY IF EXISTS "Admin read access" ON admin_allowlist;
   CREATE POLICY "Allow checking allowlist" ON admin_allowlist 
   FOR SELECT USING (true);
   ```
   - **Why:** The default policy creates a chicken-egg problem
   - **Without this:** Admin login will redirect to homepage

7. **Add your email to allowlist**
   - In SQL Editor, run:
   ```sql
   INSERT INTO admin_allowlist (email) VALUES ('your-email@example.com');
   ```
   - Replace with your actual email

8. **Get API credentials**
   - Go to Settings → API
   - Copy "Project URL" and "anon public" key
   - Copy "service_role secret" key (click "Reveal")

9. **Configure environment**
   Create `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   CROSSREF_EMAIL=your-email@example.com
   ```

10. **Start the server**
   ```bash
   npm run dev
   ```

11. **Test admin login**
    - Go to http://localhost:3000/auth/login
    - Enter your email (the one you added to allowlist)
    - Click "Send Magic Link"
    - Check your email
    - Click the magic link
    - Should redirect to http://localhost:3000/admin

### What Works in Full Setup
- ✅ Everything!
- ✅ Database queries return real data
- ✅ Authentication works
- ✅ Can import publications by DOI
- ✅ Changes persist to database
- ✅ ISR revalidation works

---

## Verification

Once running, verify these pages load:

- [ ] http://localhost:3000 (Home)
- [ ] http://localhost:3000/publications (Publications list)
- [ ] http://localhost:3000/people (Lab members roster)
- [ ] http://localhost:3000/people/[slug] (Person profile — if seeded)
- [ ] http://localhost:3000/auth/login (Admin login)
- [ ] http://localhost:3000/admin (Admin dashboard, after login)
- [ ] http://localhost:3000/api/doi?doi=10.1038/nature12373 (API test)

---

## Common Issues

### Port 3000 already in use
```bash
# Use a different port
npm run dev -- -p 3001
```

### "Cannot find module '@/...'"
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Magic link not received
- Check spam folder
- Verify Email provider is enabled in Supabase
- Check Supabase logs (Authentication → Logs)
- Try "Send test email" in Supabase settings

### DOI import returns error
- Verify `CROSSREF_EMAIL` is set in `.env.local`
- Try a known-good DOI: `10.1038/nature12373`
- Check browser console for specific error

---

## Next Steps

- **Demo Mode:** Explore the codebase, read documentation
- **Full Setup:** Replace placeholder content, customize, deploy

See full documentation:
- `README.md` - Comprehensive setup guide
- `docs/PI_DEMO_SCRIPT.md` - 3-minute feature walkthrough
- `docs/ARCHITECTURE.md` - Technical deep dive
- `VERIFICATION.md` - Complete testing checklist
- `PROJECT_SUMMARY.md` - What was built and why

---

## Getting Help

- Check `README.md` troubleshooting section
- Review browser console for errors (F12)
- Check terminal for server errors
- Read error messages carefully (they're usually helpful!)

**Estimated setup time:**
- Demo Mode: 2 minutes
- Full Setup: 15 minutes (first time)

**Good luck! 🌱**
