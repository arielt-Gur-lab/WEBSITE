# Plant Pathology Lab Website — Documentation

Documentation for the Gur Lab (Plant Pathology) website project.

## Architecture & overview

- [Architecture](architecture/ARCHITECTURE.md) — System overview, tech stack, patterns (ISR, auth, DB)
- [Project summary](architecture/PROJECT_SUMMARY.md) — High-level project description
- [Site features](SITE_FEATURES.md) — List of features and pages (e.g. for launch announcements)
- [Changelog](CHANGELOG.md) — Version history (`main`, v1.12, v1.2-dev)
- [Roadmap](ROADMAP.md) — Completed work and planned enhancements

## Guides

- [Quickstart](guides/QUICKSTART.md) — Get the project running locally
- [Coming Soon](guides/COMING_SOON.md) — Temporary Production landing page, environment variable, and launch steps
- [Migration instructions](guides/MIGRATION_INSTRUCTIONS.md) — Database and schema migrations
- [Migration 020 (hide button)](guides/MIGRATION_020_README.md) — Run migration for Projects & Capabilities hide button
- [Testing instructions](guides/TESTING_INSTRUCTIONS.md) — How to run and write tests
- [PI demo script](guides/PI_DEMO_SCRIPT.md) — Demo walkthrough for principal investigators

## Changelog & completion notes

Summary and completion docs for features and fixes live in [changelog/](changelog/):

- **People profiles** — `PEOPLE_PROFILES_COMPLETE.md` (migrations 037–038, `/uni` / `/org` routes)
- CRUD and implementation summaries (e.g. `COMPLETE_CRUD_SUMMARY.md`, `IMPLEMENTATION_COMPLETE.md`)
- Visual and design updates (`DESIGN_REFRESH.md`, `VISUAL_OVERHAUL_COMPLETE.md`)
- Database integration, themes, performance, RLS and other fixes

## Testing reports

- [Acceptance test report](testing/ACCEPTANCE_TEST_REPORT.md)
