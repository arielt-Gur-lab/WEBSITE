# REVERT POINT - Pre-Visual Overhaul

**Date:** February 16, 2026  
**Status:** Clean state before visual/gallery changes

## Current Working State

All 6 CRUD modules complete and working:
- Publications (with DOI import)
- Themes
- Projects  
- People
- Capabilities
- News

## Files State Before Changes

Key files that will be modified:
- `app/page.tsx` - Home page (will add hero)
- `app/projects/page.tsx` - Projects (will add images)
- `app/research/page.tsx` - Research themes (will enhance)
- `app/capabilities/page.tsx` - Capabilities (will add images)
- `app/news/page.tsx` - News (will add images)
- `components/projects/ProjectDialog.tsx` - (will add image_url)
- `components/news/NewsDialog.tsx` - (will add image_url)
- `components/capabilities/CapabilityDialog.tsx` - (will add image_url)
- `lib/actions/*` - (will add image_url parameters)

## Database Migrations to be Added

- `003_add_news_images.sql`
- `004_add_capabilities_images.sql`
- `005_create_gallery.sql` (NEW)

## To Revert

If user says "revert" or similar:
1. Delete new migrations (003, 004, 005)
2. Restore original files listed above
3. Run `npm run build` to verify
4. Restart dev server

## Build Status Before Changes

```
✓ Compiled successfully
✓ Linting and checking validity of types
✓ Generating static pages (22/22)
```

No TypeScript errors, all tests passing.
