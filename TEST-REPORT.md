# TEST REPORT — PajouhNama Frontend v3

Date: 2026-12-19 (last browser run)
Environment: local Linux sandbox, Ubuntu 24.04, Node.js v24.22.1, Next.js production server (`next start`), Playwright 1.66.1 with its own Chromium 161.0.8219.4 (revision 1260).

Browser setup used for the 2026-12-19 run (no root): `npx playwright install chromium` downloaded the browser, the missing shared libraries were extracted from Ubuntu noble `.deb` packages into a temporary directory without root and loaded through `LD_LIBRARY_PATH`, and `FONTCONFIG_FILE` pointed to a local `fonts.conf` with bundled fonts. `scripts/prepare-browser.mjs` then resolved that browser. Before this setup the packaged Chromium failed with a Playwright protocol error and the downloaded Chromium failed with missing `libglib-2.0.so.0`.

## Commands and actual results

| Command | Result | Notes |
| --- | --- | --- |
| `npm test` | **PASS — 8 files, 65 tests** | Domain, validation, catalog, date, money format, near-topic/expansion, collection/ranking/currency, compare component and workspace/checklist/folder/notification-dedup/storage tests. |
| `npm run typecheck` | **PASS** | TypeScript strict check. |
| `npm run lint` | **PASS** | Active application and final extracted source both pass. |
| `npm run build` | **PASS — 76 static pages** | Production App Router build (latest run 2026-12-19 after the search/calendar/planner fixes). |
| Production HTML checks (curl on `next start`) | **PASS** | Close-topics block and `expand=1`; reversed range alert; calendar Today/pager; `collection=open` has 0 cancelled cards while `collection=closed` shows them; detail pages render the document checklist, the pre-registration warning (record 40) and previous/new deadline (record 10); Share button is present. |
| `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3000 npx playwright test` (Node server) | **PASS — 12/12 (2026-12-19, 47.3s)** | Production browser workflows on `next start`: both locales and 320px overflow, language switch, search/needs/date validation, detail save/watchlist/note/compare/reload, Jalali planner + ICS download, folders/saved searches/notifications, form validation, 404 + hash bridge, SEO/robots/sitemap and axe (no serious/critical violations). New in this run: Back from detail restores search filters and scroll position (TEST-08); mobile compare at 390×844 has no page overflow (TEST-16). The English planner test expects the Gregorian date shown in the English list (`2026/03/21` for input `1405/01/01`) and checks stored `dueDate`. |
| `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3200 npx playwright test` (static export) | **PASS — 12/12 (2026-12-19, 47.7s)** | Same 12 tests against the static export served under `/PajouhNama` by `scripts/preview-pages.mjs`, with `/PajouhNama/` redirecting to `/fa`. Folder detail links now use `/folders?folder=<id>` because arbitrary folder IDs cannot be prerendered. |
| `npx playwright test` (full suite, production server) | **PASS — 21/21 (2026-12-19, 4.9m)** | Acceptance 9/9 (TEST-51..TEST-58, TEST-68) and workflows 12/12 on `next start` at 127.0.0.1:3000. Verified fixes: pre-paint theme script (no dark-mode first-paint flash), hydration-safe TEST-53 across 94 routes × light/dark, stable-button-count TEST-58 (all ~69 seeded buttons clicked, failures/errors empty), smoke waits for client-rendered results. Resolved Chromium launched with `--no-sandbox --disable-dev-shm-usage --disable-gpu`. |
| `NEXT_BASE_URL=http://127.0.0.1:3000 node smoke.cjs` | **PASS (2026-12-19)** | Browser smoke flows completed without browser errors on the Node server. |
| `NEXT_BASE_URL=http://127.0.0.1:3200 node smoke.cjs` | **PASS (2026-12-19)** | Same smoke flows on the static export (base path `/PajouhNama`); an `html` lang/dir hydration mismatch found on the first run was fixed with `suppressHydrationWarning`. |
| `npm run build:pages` | **PASS (2026-12-19)** | Static export for GitHub Pages under base path `/PajouhNama`: 424 HTML files, `robots.txt`, `sitemap.xml`, `404.html`, `.nojekyll`; canonical URLs use `https://ablmahabadi-create.github.io/PajouhNama/...`. |
| Live GitHub Pages https://ablmahabadi-create.github.io/PajouhNama/ | **PASS (2026-12-19)** | `deploy-pages` and `frontend-v3` workflows succeeded on `main`; the Pages build for the `gh-pages` commit succeeded. Browser check on the live URL: `/PajouhNama/` redirects to `/fa`, `/en/search?q=energy` shows 21 results, detail page and Vazirmatn font load, `fa` is `rtl`/`en` is `ltr`, no overflow and no page errors; `/robots.txt` and `/sitemap.xml` return 200 and an unknown path returns 404. |
| `NEXT_BASE_URL=http://127.0.0.1:3000 node scripts/check-links.mjs` | **PASS — 274 paths (2026-12-19)** | Internal links crawled from 46 seed pages; no broken internal links. |
| `NEXT_BASE_URL=http://127.0.0.1:3000 node scripts/screenshots.mjs` | **PASS (2026-12-19)** | 16 review screenshots refreshed in `screenshots/` (home, search, filters, planner, calendar, compare, detail, organization, dark theme). |
| Extracted source ZIP: `npm ci`, lint, typecheck, unit tests and build | **PASS (earlier run)** | Fresh extraction, locked install, 41 tests and 76 static pages; active `src/` tree matches the archive. Not re-run in this batch. |
| Extracted source ZIP: smoke and Playwright | **PASS (earlier run)** | Smoke PASS and **10/10** browser tests on the extracted production server. Not re-run in this batch. |
| Local Lighthouse `/fa` (2026-12-19) | **Performance 84 / Accessibility 100 / Best practices 96 / SEO 58** | Run on the production server at `http://127.0.0.1:3000/fa` with headless Chromium; FCP 1.1 s, LCP 1.1 s, CLS 0.025, TBT 650 ms. JSON saved to `docs/lighthouse-fa.json`. One sandbox run; the earlier run scored 90/100/100/58. This is not a deployed-site or before/after benchmark. |

The production server used for the 2026-12-19 browser runs was `next start` on port 3000 (the earlier runs used 3001). Playwright also has a `webServer` configuration for CI. The first two GitHub Actions runs passed install, lint, typecheck, unit tests, build and Playwright, but failed in the production-server phase. The second run showed that the dev webServer had overwritten `.next`; the workflow now uses a direct Next webServer, a separate production port (3100), and rebuilds production after E2E. The equivalent local sequence passes smoke and the 274-link crawl. A later run reached packaging but failed because the active `coverage` route was ignored in a clean checkout; the ignore rule is now anchored and the clean-checkout ZIP passes. Remote CI status is tracked on PR #1. `npm ci` succeeds, but `npm audit` still reports advisories in the pinned dependency toolchain; this is an open security-review item, not a clean-audit claim.

## Acceptance-test coverage

The mandatory TEST-01–TEST-68 list is broader than the automated suites above. The following statuses are deliberately honest:

| Area | Status | Evidence / remaining work |
| --- | --- | --- |
| Bilingual search and catalog fixtures | Partially verified | Unit tests and browser search flows pass; every mandatory query/filter/migration case is not individually automated. |
| Dates, Jalali picker, planner and ICS | Partially verified | Conversion/boundary/unit tests and planner/ICS browser tests pass; all keyboard, touch, timezone, DST and every calendar event case remain to be checked. |
| Workspace persistence and migration | Partially verified | Save/compare/folder/note/planner flows and reload persistence pass; multi-session isolation, quota, corrupt storage and full migration matrix remain not run. |
| Forms, public pages and internal links | Partially verified | Form validation/local-only behavior and 274-link crawl pass; every button, deep link, error/empty/source-down state is not individually exercised. |
| Responsive and accessibility | Partially verified | 320px smoke/overflow checks and axe on key pages pass; full manual keyboard, screen-reader, focus and dark-mode review is not complete. |
| Production and delivery | Partially verified | Production build, extracted-ZIP build and browser runs pass; actual GitHub Actions execution remains pending. |

### Latest acceptance tests (2026-12-19, this session)

- Added `tests/e2e/acceptance.spec.ts` covering TEST-51..TEST-58 and TEST-68 (keyboard-only search/filter/detail, dialog focus, light/dark on every page, bilingual rendering, 320px overflow, direct/refresh/Back/Forward, empty/error/incomplete/source-down states, button clicks, interaction parity/races/persistence/focus).
- TEST-51 PASS and TEST-52 PASS in Playwright (dev server on 127.0.0.1:3000).
- Hydration fix: `src/components/site-shell.tsx` and `src/components/workspace-provider.tsx` now only write html attributes/styles when the value differs.
- Added favicon `src/app/icon.svg`.
- Full acceptance run (2026-12-19, production server): TEST-53..TEST-58 and TEST-68 are now **PASS**; the whole e2e suite is 21/21 and smoke is PASS.
- Dark-mode first-paint flash fixed with a pre-paint inline theme script in `src/app/layout.tsx` that mirrors `applyTheme()`; TEST-53 uses hydration-safe `setThemeViaUi` and TEST-58 waits for stable button counts; smoke waits for client-rendered search results.

## Not run / deferred

- Firefox and WebKit browser runs.
- Full manual WCAG 2.2 AA audit and assistive-technology testing.
- Real backend, authentication, admin/editorial, live-source and notification tests (out of frontend-only scope).
- Deployed Lighthouse/performance baseline and public indexing test; the demo is noindex by default.
- Full TEST-01–TEST-68 sign-off. This report is **not** a claim that the whole contract is complete.

## Reproduction

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
npm run package:zip
```

For a running production server, use the `PLAYWRIGHT_BASE_URL`/`NEXT_BASE_URL` commands shown in `README.md`.
