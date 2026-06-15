# Files in project root — reference

This document lists what belongs in the repository root and what was moved elsewhere.

## Current root files (after cleanup)

| File | Purpose |
|------|--------|
| `.env.example`, `.env.local` | Environment config (local not committed) |
| `.gitignore` | Git ignore rules |
| `commit.bat` | Git add/commit/push using `committext.txt`; must run from repo root |
| `committext.txt` | Commit message for next push (agent writes summary here) |
| `components.json` | shadcn/ui config |
| `middleware.ts` | Next.js middleware |
| `next.config.js`, `next-env.d.ts` | Next.js config |
| `package.json`, `package-lock.json` | Dependencies |
| `postcss.config.mjs` | PostCSS config |
| `README.md` | Project readme |
| `Start demo.bat` | Runs `npm run dev` (from root) |
| `supabase_dump.sql` | Full DB dump backup (optional: move to `scripts/` if desired) |
| `tailwind.config.ts`, `tsconfig.json`, `vercel.json` | Build/deploy config |

## Moved into docs/

- **MIGRATION_020_README.md** → `docs/guides/MIGRATION_020_README.md` (migration 020 instructions)
- **SITE_FEATURES.md** → `docs/SITE_FEATURES.md` (site features list for launch etc.)
- **CHANGELOG.md**, **ROADMAP.md** → `docs/CHANGELOG.md`, `docs/ROADMAP.md` (version history and plans)

See [docs/README.md](README.md) for the full documentation index.
