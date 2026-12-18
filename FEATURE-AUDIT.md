# FEATURE AUDIT — PajouhNama Frontend v2.0

Date: 2026-12-18
Baseline commit: `1469441` (single-file vanilla JS app, Vite 8 lib IIFE build, offline `dist/index.html`)

Status legend: **Implemented**, **Partially Implemented**, **Missing**, **Broken**, **Needs Redesign**, **Needs Backend Later**, **Out of Current Scope**.

## 1. Baseline source reviewed

| File | Role | Finding |
| --- | --- | --- |
| `index.html` | Single shell with static containers | Minimal; no per-page metadata, no skip link, no theme toggle |
| `app.js` (1126 lines) | All rendering, routing, state, modals | Monolithic; no service layer; no URL routes beyond `#bank=…`; admin/editor workflows mixed into public UI |
| `atlas.js` | Sample filter options, presentation helpers | Bilingual `fa|en` strings; filters limited to 8 options |
| `model.js` | Local record validation, batch import, ICS | Contains review/admin logic (`statuses`, `tabs`, batch rows) |
| `public/data.js` | 12 opportunities + 3 archive rows | Too small; fictional data mixed with real organization names and URLs |
| `public/style.css`, `workspace.css`, `atlas.css` | Styling | Light theme only; hard-coded colors; desktop-first; no design tokens |
| `public/assets` | Vazirmatn, Lucide icons, flags, earth.webp | Reusable, licensed assets |
| `smoke.cjs` | Playwright flow (old UI selectors) | Depends on old admin workflow and selectors |

## 2. Feature inventory (baseline)

| # | Feature | Baseline status | Note |
| --- | --- | --- | --- |
| F-01 | Home hero + bilingual search box | Implemented | Search limited to keyword + country |
| F-02 | Goal-based quick filters | Partially Implemented | 4 goals only; type-based shortcuts |
| F-03 | Discipline browse tiles | Partially Implemented | 6 fixed fields, no discipline pages |
| F-04 | Country browse | Partially Implemented | 9 flags, no country pages |
| F-05 | Opportunity cards (grid/list) | Implemented | Card lacks status, eligibility, validity, documents |
| F-06 | Full-text bilingual search | Partially Implemented | `norm` + tiny synonym table; no lexicon, no exact-title priority |
| F-07 | Advanced filters | Partially Implemented | 8 single-select options; no multi-select, no URL persistence of most filters |
| F-08 | Sort & pagination | Partially Implemented | "Latest" / "Deadline" only; "Show more" instead of pagination |
| F-09 | Opportunity detail | Partially Implemented | Modal only; no stable URL; limited fields |
| F-10 | Compare (2–3) | Partially Implemented | Modal table; 6 rows; no diff-only persistence, no mobile plan |
| F-11 | Saved opportunities | Implemented | IDs in localStorage; no folders, notes per card |
| F-12 | Folders | Missing | — |
| F-13 | Personal notes | Partially Implemented | Single text per opportunity, no title/search |
| F-14 | Action planner | Partially Implemented | One plan per opportunity (stage, task, date) |
| F-15 | Calendar & reminders | Missing | Only ICS download for one deadline |
| F-16 | Saved searches / watchlist | Partially Implemented | Saved filter object with rename/apply; no alert settings, no new-results preview |
| F-17 | Notifications center | Missing | — |
| F-18 | Research profile | Partially Implemented | Name + one interest field |
| F-19 | Recommendations | Partially Implemented | Field-match list, no explanation |
| F-20 | Eligibility check | Partially Implemented | Applicant type + language only; no reasons/evidence |
| F-21 | Research needs bank | Partially Implemented | A type flag only; no dedicated fields/pages |
| F-22 | Programs / multi-topic calls | Missing | — |
| F-23 | Organizations pages | Missing | — |
| F-24 | Countries pages | Missing | — |
| F-25 | Disciplines pages | Missing | — |
| F-26 | Public submission form | Needs Redesign | 10-field admin-style editor; goes to local review queue |
| F-27 | Bulk import / editorial review | Out of Current Scope | Present in baseline; must be preserved but separated from public UI |
| F-28 | Quick link suggestion | Missing | — |
| F-29 | Report error / correction / removal | Partially Implemented | Free-text report tied to review panel |
| F-30 | Sources & coverage page | Partially Implemented | Small modal list; no statuses or filters |
| F-31 | Methodology & trust page | Missing | Small privacy modal only |
| F-32 | Guide / FAQ / legal / accessibility / contact / about | Missing | — |
| F-33 | Dark theme | Missing | — |
| F-34 | Bilingual (fa/en) full UI | Partially Implemented | Major flows bilingual, but no routing per language |
| F-35 | Deep links & browser back/forward | Partially Implemented | Hash only for result filters; details are modals |
| F-36 | Share / export / print | Partially Implemented | Search link, email share, JSON export, ICS |
| F-37 | Mock service layer | Missing | Logic inline in `app.js` |
| F-38 | Storage adapter with versioning | Missing | Raw `localStorage` calls |
| F-39 | Design tokens / design system | Missing | Inline colors |
| F-40 | Accessibility (WCAG 2.2 AA) | Partially Implemented | Focus styles, `aria-*` basics; no skip link, no focus trap, no dark contrast check |
| F-41 | Responsive mobile | Partially Implemented | Modal-based navigation; 320px tested in old smoke |
| F-42 | Real date/Jalali module | Missing | Fixed `days` offsets; `Intl` only |
| F-43 | Money/currency formatter | Missing | Plain strings |
| F-44 | Test clock | Missing | Dates seeded as day offsets |
| F-45 | Data model (full Opportunity) | Missing | ~12 fields |
| F-46 | 60+ sample records with required scenarios | Missing | 15 rows (12 + 3) |
| F-47 | Documentation set | Missing | Only README files |

## 3. Key baseline defects

1. `app.js` mixes public discovery and editorial/admin tools in the same navigation ("Workspace → Review", publish, merge, batch import).
2. Real organization names (European Commission, INSF, University of Oxford, DFG, ETH, etc.) are linked to fictional calls, violating section 47.
3. No per-opportunity URL; details/comparison are modals only; browser Back does not restore filters reliably.
4. Search normalization does not handle Arabic `ي/ك` variants in all inputs, `ZWNJ`, digits, or a real bilingual lexicon.
5. Filter panel is single-select and has no chips removal per group, no active count, no multi-select.
6. Amounts are free-text strings; no currency separation (toman vs rial), no "unknown" semantics.
7. No dark mode, no design tokens, no RTL/LTR logical tokens beyond a few `inset-inline`.
8. No skip link, no focus trap in the `<dialog>`, no `aria-live` announcements for result count changes.
9. `localStorage` failures fall back silently; no migration/versioning, no memory fallback notice.
10. `model.js::valid()` requires a future deadline, so expired local records cannot be listed/handled.

## 4. Architectural decision

Keep **Vite 8 + plain ES modules** (no framework) because:

- The baseline already builds to a single classic IIFE bundle and runs from `file://`; a framework rewrite would add risk and weight without a product benefit.
- The module budget is small; native DOM rendering plus an explicit render pipeline keeps performance good on low-end devices.
- The architecture is split into `src/core` (i18n, store, router, date, money, normalize), `src/data` (fixtures + dictionaries), `src/services` (mock services with async contracts), `src/components`, `src/pages`. Pages depend on services only, so real APIs can replace mocks later.
- Routing uses hash routes (`#/fa/search?…`, `#/en/opportunity/12/slug`) so every page is refreshable and shareable and works from `file://`.

The baseline admin/editorial code is **not deleted**. It is isolated behind `src/legacy/admin.js` with `FEATURES.admin = false`; it is never linked from the public UI. Its documentation lives in `DEFERRED-FEATURES.md`.

## 5. Final status summary

See `REQUIREMENTS-MATRIX.md` for the per-requirement status (baseline → final) and `TEST-REPORT.md` for verification evidence.
