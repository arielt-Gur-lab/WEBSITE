# Migration 020 - Hide Button for Projects & Capabilities

כדי שכפתור ההסתרה יעבוד בעמוד הניהול של Projects ו-Capabilities, צריך להריץ את ה-migration.

**ב-Supabase Dashboard:**
1. פתח את ה-SQL Editor
2. העתק והרץ את התוכן של `supabase/migrations/020_projects_capabilities_hidden.sql`

**או מהטרמינל (אם משתמשים ב-Supabase CLI):**
```bash
npx supabase db push
```
