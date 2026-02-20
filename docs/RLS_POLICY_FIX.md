# Critical Setup Note - admin_allowlist RLS Policy

## ⚠️ IMPORTANT: Fix This First!

If you followed the setup and **admin login redirects to homepage**, this is why:

## The Problem

The database migration includes this RLS policy:

```sql
CREATE POLICY "Admin read access" ON admin_allowlist FOR SELECT
USING (
  auth.email() IN (SELECT email FROM admin_allowlist)
);
```

**This is circular logic:**
- To read the allowlist, you must be IN the allowlist
- But the middleware needs to READ the allowlist to check if you're in it
- Result: Nobody can ever access admin (redirect loop)

## The Fix

Run this in Supabase SQL Editor:

```sql
-- Remove the circular policy
DROP POLICY IF EXISTS "Admin read access" ON admin_allowlist;

-- Create a policy that allows checking membership
CREATE POLICY "Allow checking allowlist" ON admin_allowlist 
FOR SELECT 
USING (true);
```

## Why This Is Safe

- ✅ Only allows **reading** the email list (SELECT)
- ✅ Doesn't allow INSERT/UPDATE/DELETE (still protected)
- ✅ Email addresses aren't sensitive (just identifies who can admin)
- ✅ Real protection is in other tables (publications, projects, etc.)

## Alternative: Disable RLS Completely

If you want maximum simplicity for a private demo:

```sql
ALTER TABLE admin_allowlist DISABLE ROW LEVEL SECURITY;
```

This removes all RLS checks on the allowlist table.

## Verify It's Fixed

After running the fix:

1. Restart your dev server (`Ctrl+C`, then `npm run dev`)
2. Go to `/auth/login`
3. Enter your admin email
4. Click the magic link in your email
5. Should redirect to `/admin` (not homepage!)

## Still Not Working?

Check these:

1. **Email exactly matches**
   ```sql
   SELECT * FROM admin_allowlist;
   -- Compare to your login email (case-sensitive)
   ```

2. **Session cookies exist**
   - F12 → Application → Cookies
   - Look for `sb-*` cookies
   - If missing, magic link didn't create session

3. **Server logs**
   - Check terminal for middleware errors
   - Should see database queries when accessing /admin

4. **Browser console**
   - F12 → Console
   - Look for Supabase errors

## This Fix Is Already Documented

See:
- **README.md** - Step 5 in installation
- **QUICKSTART.md** - Step 6 in full setup
- **TESTING_INSTRUCTIONS.md** - Troubleshooting section

---

**Bottom Line:** Run the SQL fix above, restart dev server, and admin login will work!

**Date:** February 15, 2026  
**Priority:** Critical for setup  
**Time to Fix:** 30 seconds
