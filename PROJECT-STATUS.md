# PROJECT STATUS — PajouhNama Frontend v2.0

## Current phase
PHASE 3 — DESIGN SYSTEM & APP SHELL (in progress) — next: remaining pages (search/results, detail, workspace, planner, calendar, forms, static)

## Done and pushed to main
- Phase 1 (`ac60250`): `FEATURE-AUDIT.md`, `REQUIREMENTS-MATRIX.md`.
- Phase 2 (`9dc00fa`): foundation (`src/core`, `src/data`, `src/services`, `public/assets/ui-icons.js`).
- Phase 3 (this commit, partial):
  - Design system CSS: `public/styles/tokens.css` (light/dark tokens, RTL/LTR logical properties, local Vazirmatn), `app.css` (buttons, forms, cards, header/footer, modal, toast, tabs, pagination), `pages.css` (home, search, detail, compare, workspace, calendar, etc.), `responsive.css` (320px–1920px, print, reduced motion).
  - Bilingual UI dictionary `src/locales/dict.js` (`[fa, en]` pairs; parity guaranteed by construction); `src/core/i18n.js` updated.
  - New app shell: `index.html`, `src/main.js` (hash router, page registry, theme, global actions), `src/ui/shell.js` (header, dropdown menus, mobile drawer, bottom nav, footer, compare bar, theme cycle, language switch), `src/ui/components.js` (opportunity card, badges, pagination, empty state, share modal, CSV export), `src/core/refresh.js`.
  - Home page `src/pages/home.js`: hero with accessible search combobox, 10 goals, 8 shelves, disciplines, countries, how-it-works, stats, transparency band, CTA.
  - Build retargeted to `src/main.js` (Vite IIFE for `file://`); `npm run build` passes.

## Remaining in Phase 3+
- Search/results page with full filter panel (all §15 groups), chips, 10 sorts, 3 views, pagination, URL sync, near-term/expand.
- Detail page (all §18 blocks), compare, needs/programs/organizations/countries/disciplines, workspace (saved, folders, saved searches, planner, calendar, notifications, history, profile, settings), forms (submit, suggest-link, report, correction, contact), static/legal/help, auth mock, 404.
- Legacy admin code isolation under `src/legacy/` with `FEATURES.admin=false`.
- Tests, docs, ZIP, final report (Phases 10–12).

## Open decisions
- Semantic search and live source ingestion are intentionally deferred (documented later).
- Browser (Chromium) is not available in this VM; UI/visual tests will be recorded as Not Run honestly.
