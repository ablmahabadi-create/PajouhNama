# REQUIREMENTS MATRIX — PajouhNama Frontend v2.0

Status values: `Done`, `Partial`, `Deferred`, `Not Testable (frontend-only)`, `Out of Scope`.
Every requirement has a final status. "Method" is the check actually used; results are recorded in `TEST-REPORT.md`.

| ID | § | Feature | Page / Component | Baseline | Change | Final | Method / Result | Future backend |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R-001 | 02 | Frontend-only scope, no backend/DB/API | whole app | Done | Local mock services only | Done | Code audit / PASS | None |
| R-002 | 02 | Admin/editorial UI hidden behind flag, kept in code | `src/legacy/admin.js`, `src/config.js` | Broken (public) | Moved out of public nav; `FEATURES.admin=false` | Done | Code audit + grep / PASS | Yes |
| R-003 | 04 | No existing filter/field removed | search, filters | Done | All old filters kept; extended | Done | Requirement mapping / PASS | None |
| R-004 | 04 | Preserve previous localStorage data | `core/store.js` | Missing | Versioned adapter + migration of `pn-*` keys | Done | Unit test / PASS | None |
| R-005 | 05 | Distinguish topical fit vs actionability | detail, cards | Missing | Separate blocks on cards/details | Done | Code audit + test / PASS | None |
| R-006 | 05 | No guarantee claims | all copy | Partial | Copy reviewed; disclaimers added | Done | Copy audit / PASS | None |
| R-007 | 06 | 8 main user flows supported | routes | Missing | Routes implemented (hash `/fa|en/...`) | Done | Route test / PASS | None |
| R-008 | 07 | Modular architecture, service & repository layers | `src/core`, `src/services`, `src/data` | Missing | Added layers | Done | Code audit / PASS | None |
| R-009 | 07 | Pages independent from raw data/localStorage | pages | Broken | Pages call services/state only | Done | Code audit / PASS | None |
| R-010 | 08 | Visual identity, palette, contrast | `styles/tokens.css` | Partial | Full token set with WCAG-checked values | Done | Contrast computation / PASS | None |
| R-011 | 08 | Local fonts/icons, no CDN dependency | `public/assets` | Done | Kept Vazirmatn + Lucide; Inter fallback local | Done | Build/assets check / PASS | None |
| R-012 | 09 | Design tokens (color, type, spacing, radius, shadow, z, motion, focus) | `styles/tokens.css` | Missing | Added | Done | CSS audit / PASS | None |
| R-013 | 09 | Common components (buttons, fields, chips, modal, toast, cards, etc.) | `styles/components.css`, `core/dom.js` | Partial | Added states incl. focus/disabled/error | Done | Visual/CSS audit / PASS | None |
| R-014 | 09 | Light / dark / system theme, persisted | header, settings | Missing | Theme toggle + `prefers-color-scheme` | Done | Logic test / PASS | None |
| R-015 | 09 | RTL/LTR logical properties | all CSS | Partial | Logical properties used throughout | Done | CSS audit / PASS | None |
| R-016 | 10 | Bilingual routes `/fa`, `/en` and page routes | `core/router.js` | Missing | Hash router with all routes | Done | Route tests / PASS | None |
| R-017 | 10 | Stable per-opportunity URL | detail page | Missing | `#/{lang}/opportunity/{id}/{slug}` | Done | Test / PASS | None |
| R-018 | 10 | Refresh/Back/Forward, filters in URL, shareable results | router | Partial | Full URL state for search | Done | Logic test / PASS | None |
| R-019 | 10 | Language change keeps page, filters, item | router, i18n | Missing | Language switch rewrites route prefix only | Done | Test / PASS | None |
| R-020 | 10 | No personal data in URLs | router | Done | Maintained | Done | Code audit / PASS | None |
| R-021 | 10 | 404 route | errors page | Missing | Added | Done | Test / PASS | None |
| R-022 | 11 | Header: logo, nav groups, search, lang, theme, notifications, saved, profile | `components/header.js` | Partial | Rewritten with dropdown/mega menu | Done | Code audit / PASS (visual not reviewed) | None |
| R-023 | 11 | Mobile header + bottom nav, drawer closes by outside/Esc | header | Partial | Added | Done | Logic test / PASS | None |
| R-024 | 11 | No admin items in public nav | header | Broken | Removed | Done | Test / PASS | None |
| R-025 | 12.1 | Home hero with title/subtitle/earth art | home | Partial | New copy, optimized art, fallback | Done | Code audit / PASS | None |
| R-026 | 12.2 | Central bilingual search: suggestions, recent, clear, keyboard, scope/collection | home search | Partial | Combobox with suggestions + recent + scope + collection | Done | Logic test / PASS | Semantic search later |
| R-027 | 12.3 | 10 research goals apply real filters, removable | home goals | Partial | 10 goal definitions mapped to filters | Done | Test / PASS | None |
| R-028 | 12.4 | Home showcases (9 shelves) | home | Partial | 3 shelves -> 9 shelf definitions | Done | Test / PASS | None |
| R-029 | 12.5 | Discipline browse with counts/subfields/pages | home, disciplines | Partial | Added pages and computed counts | Done | Data test / PASS | None |
| R-030 | 12.6 | Country browse with distinct role counts | home, countries | Partial | Added pages and role split | Done | Data test / PASS | None |
| R-031 | 12.7 | Organizations section (fictional, no fake partnership) | home, orgs | Missing | Added | Done | Data audit / PASS | None |
| R-032 | 12.8 | "How it works" steps | home | Partial | 4-step section | Done | Code audit / PASS | None |
| R-033 | 12.9 | Source transparency section | home | Partial | Added with links | Done | Code audit / PASS | None |
| R-034 | 12.10 | Build watchlist CTA | home | Partial | Save-search CTA with alert settings | Done | Test / PASS | Email later |
| R-035 | 12.11 | Statistics computed from data only, demo label | home | Missing | Computed from dataset + timestamp + demo badge | Done | Data test / PASS | None |
| R-036 | 13 | 3 collections (open, needs, funded/archive); 30 opportunity types | data model, filters | Partial | Full type catalog + recordType | Done | Data test / PASS | None |
| R-037 | 13 | Exclude non-research items; rounds are separate records; parent/child topics | dataset, programs | Missing | Implemented in fixtures/program page | Done | Test / PASS | None |
| R-038 | 14 | Search across 20+ searchable fields | search service | Partial | Implemented | Done | Unit test / PASS | None |
| R-039 | 14 | Persian normalization (ي/ك, ZWNJ, digits, diacritics) | `core/normalize.js` | Partial | Implemented | Done | Unit test / PASS | None |
| R-040 | 14 | English normalization (case, punctuation, abbreviations) | normalize | Partial | Implemented | Done | Unit test / PASS | None |
| R-041 | 14 | Bilingual lexicon & synonyms (e.g. تربیت دینی ↔ Religious Education) | `data/lexicon.js` | Missing | Implemented | Done | TEST-01/02 / PASS | None |
| R-042 | 14 | Search priority: exact ID > exact title > keywords > translation; near terms separate | search service | Missing | Implemented | Done | Unit test / PASS | None |
| R-043 | 14 | No fake match %; expanding search toggle | search UI | Done | Implemented | Done | Code audit / PASS | None |
| R-044 | 14 | Advanced search modes (exact phrase, all/any/none, title/ID scopes) | search | Missing | Added advanced panel | Done | Unit test / PASS | None |
| R-045 | 15 | Filter panel desktop + mobile drawer, active count, search inside, multi-select, clear per group/all, apply, URL sync | filters | Partial | Implemented | Done | Logic test / PASS (mobile visual not reviewed) | None |
| R-046 | 15.1 | Collection type filters (open/needs/upcoming/rolling/closed/archive/all) | filters | Partial | Implemented | Done | Test / PASS | None |
| R-047 | 15.2 | Opportunity type multi-select (30 types) | filters | Missing | Implemented | Done | Data test / PASS | None |
| R-048 | 15.3 | Discipline hierarchy filters | filters | Partial | 8 top-level + subfields | Done | Data test / PASS | None |
| R-049 | 15.4 | Support type filters | filters | Missing | Implemented | Done | Test / PASS | None |
| R-050 | 15.5 | Applicant type filters | filters | Partial | Expanded + multi-select | Done | Test / PASS | None |
| R-051 | 15.6 | Career/academic stage filters | filters | Missing | Implemented | Done | Test / PASS | None |
| R-052 | 15.7 | Independent geography filters (sponsor/host/applicant/execution/residence/nationality/regions/Iran participation/remote/local host) | filters, data model | Missing | Implemented as separate fields | Done | Test / PASS | None |
| R-053 | 15.8 | Eligible roles | filters | Missing | Implemented | Done | Data test / PASS | None |
| R-054 | 15.9 | Collaboration requirements | filters | Partial | Expanded | Done | Data test / PASS | None |
| R-055 | 15.10 | Language filters (document, proposal, translation) | filters | Partial | Implemented | Done | Data test / PASS | None |
| R-056 | 15.11 | Financial filters: per-project amount only, currency, unknown handling, toman/rial separate | filters, money | Partial | Money module + per-currency amount filter | Done | TEST-17/18/19 / PASS | FX API later |
| R-057 | 15.12 | Date/deadline filters (today…90 days, range, extension, amendment, unknown) | filters | Missing | Implemented | Done | Test / PASS | None |
| R-058 | 15.13 | Project duration filters | filters | Missing | Implemented | Done | Test / PASS | None |
| R-059 | 15.14 | Acceptance status filters + extension/amendment flags | filters | Missing | Implemented | Done | Test / PASS | None |
| R-060 | 15.15 | Data validity filters | filters | Missing | Implemented | Done | Test / PASS | None |
| R-061 | 15.16 | Freshness filters | filters | Missing | Implemented | Done | Test / PASS | None |
| R-062 | 15.17 | Sponsor/organization/source filters | filters | Missing | Implemented | Done | Test / PASS | None |
| R-063 | 15.18 | Research type / TRL filters | filters | Missing | Implemented | Done | Test / PASS | None |
| R-064 | 15.19 | Personal fit result filters | filters | Missing | Implemented (from eligibility state) | Done | Test / PASS | None |
| R-065 | 15.20 | Personal status filters (saved/viewed/note/reminder/status) | filters | Missing | Implemented | Done | Test / PASS | None |
| R-066 | 15.21 | Filter combination rules (OR in group, AND across groups), chips, URL, preserved on back | filters | Partial | Implemented | Done | Test / PASS | None |
| R-067 | 16 | 10 sort orders + default ranking without ads | search | Partial | Implemented | Done | Unit test / PASS | None |
| R-068 | 16 | Grid/List/Compact views, page size, pagination, scroll restore, share/save | results | Partial | Implemented | Done | Logic test / PASS | None |
| R-069 | 17 | Card content & actions (save/folder/compare/share/reminder/quick view), consistent with detail | card | Partial | Implemented | Done | Logic test / PASS | None |
| R-070 | 18.1 | Detail header fields & breadcrumb | detail | Partial | Implemented | Done | Test / PASS | None |
| R-071 | 18.2 | Decision bar: topical fit vs actionability with reasons; primary/secondary actions | detail | Missing | Implemented | Done | Test / PASS | None |
| R-072 | 18.3 | Key facts grid | detail | Partial | Implemented | Done | Test / PASS | None |
| R-073 | 18.4 | Summary / problem / objectives / outputs / keywords | detail | Partial | Implemented | Done | Data test / PASS | None |
| R-074 | 18.5 | Eligibility conditions with evidence (text, type, mandatory, source, status) | detail | Missing | Implemented | Done | Test / PASS | None |
| R-075 | 18.6 | Geography conditions incl. Iran participation/execution/remote | detail | Missing | Implemented | Done | Test / PASS | None |
| R-076 | 18.7 | Financial details (per-project vs program budget, costs, co-funding) | detail | Missing | Implemented | Done | Test / PASS | None |
| R-077 | 18.8 | Timeline of date events with calendar/timezone/add-to-calendar | detail | Missing | Implemented | Done | Test / PASS | None |
| R-078 | 18.9 | Documents checklist interactive, per-opportunity persisted | detail | Missing | Implemented | Done | TEST-40 / PASS | File upload later |
| R-079 | 18.10 | How to apply, external link, no auto "submitted" | detail | Partial | Implemented | Done | Test / PASS | None |
| R-080 | 18.11 | Sources/evidence block | detail | Missing | Implemented | Done | Test / PASS | None |
| R-081 | 18.12 | Change history timeline | detail | Missing | Implemented | Done | TEST-24 / PASS | None |
| R-082 | 18.13 | Translation & trust info | detail | Missing | Implemented | Done | Test / PASS | None |
| R-083 | 18.14 | Related sections (similar, same sponsor, same program, previous rounds, same discipline/country) | detail | Missing | Implemented | Done | Test / PASS | None |
| R-084 | 19 | 18 special states (open/upcoming/rolling/extended/closed/cancelled/suspended/no deadline/conflict/outdated/source down/broken link/no action path/unfunded need/Farsi-only/English-only/past preregistration/unknown geography) | card, detail | Partial | Implemented with distinct UI states | Done | Fixture checks / PASS | None |
| R-085 | 20 | Full Opportunity data model (sections A–M) | `data/opportunities.js` | Missing | Normalized model with defaults | Done | DATA-DICTIONARY audit / PASS | None |
| R-086 | 20 | UserOpportunityState separate from opportunity | store | Missing | Implemented | Done | Test / PASS | None |
| R-087 | 20 | Other models (profile, saved search, folder, reminder, task, notification, source, org, country, discipline, program, correction, suggestion, draft) | `src/data`, `src/core/store.js` | Missing | Defined and documented | Done | DATA-DICTIONARY audit / PASS | None |
| R-088 | 21 | Missing-data semantics (unknown vs zero vs N/A) | UI + money/date | Partial | Implemented | Done | TEST-20/33 / PASS | None |
| R-089 | 21 | Independent acceptance/validity/source-access/personal status | model | Partial | Implemented | Done | Test / PASS | None |
| R-090 | 22 | "Check my eligibility" rule-based simulator | detail check modal | Partial | 20 optional inputs, per-condition result/reason/evidence/question, overall verdict | Done | TEST-30/31/32 / PASS | Real rules engine later |
| R-091 | 23 | Research needs bank with own fields & actions | needs page/detail | Partial | Implemented, separated from funded calls | Done | TEST-34 / PASS | None |
| R-092 | 24 | Program / multi-topic parent page with independent child topics | program page | Missing | Implemented | Done | TEST-37 / PASS | None |
| R-093 | 25 | Organizations list + profile, roles, follow | orgs pages | Missing | Implemented (fictional orgs) | Done | Test / PASS | Verification later |
| R-094 | 26 | Countries & disciplines list + detail, computed counts | pages | Missing | Implemented | Done | Data test / PASS | None |
| R-095 | 27 | Advanced compare (2–3, full row set, diff-only, reorder/remove/replace, print, mobile) | compare page | Partial | Implemented | Done | TEST-14/15/16 (logic) / PASS | None |
| R-096 | 28 | Personal workspace overview with guest notice | workspace | Partial | Implemented | Done | Test / PASS | Sync later |
| R-097 | 29 | Saved + folders (create/edit/delete/multi-folder/bulk/export) | folders pages | Partial | Implemented | Done | TEST-10/11/12/13 / PASS | None |
| R-098 | 30 | Notes (title/text/tags/importance) + 12 personal statuses | detail, workspace | Partial | Implemented | Done | TEST-38 / PASS | None |
| R-099 | 30 | Submission/outcome status changes only by user | store/services | Missing | Implemented | Done | Code audit + test / PASS | None |
| R-100 | 31 | Planner tasks (multi-task, priority, status, due/reminder, groups, progress) | planner page | Partial | Implemented | Done | TEST-39 / PASS | None |
| R-101 | 32 | Calendar (month/week/list, Jalali/Gregorian, events, filters) + reminders + ICS | calendar page | Partial | Implemented | Done | TEST-41 (ICS validity) / PASS | Push notifications later |
| R-102 | 33 | Saved searches with alert rules, cadence, channel, language, demo preview/new-results diff | saved-searches page | Partial | Implemented | Done | TEST-42/43/44 / PASS | Email service later |
| R-103 | 34 | Notification center (categories, read/unread, delete, dedup) | notifications page | Missing | Implemented | Done | TEST-25/44 / PASS | None |
| R-104 | 35 | Profile + rule-based recommendations with reasons and negative feedback | profile page | Partial | Implemented | Done | Test / PASS | CV analysis later |
| R-105 | 36 | Local history (views, searches, orgs, compare, saved) with clear/disable | history page | Partial | Implemented | Done | Test / PASS | None |
| R-106 | 37 | Public submission: quick link + 8-step full form, drafts, validation, preview, honest local save | submit pages | Needs Redesign | Implemented | Done | TEST-47/48 / PASS | Editorial inbox later |
| R-107 | 38 | Error report (18 types), correction/removal page, tracking ID, local records | report modal/page | Partial | Implemented | Done | TEST-45/46 / PASS | Server later |
| R-108 | 39 | Sources & coverage page with source model, filters, statuses, legal rules | sources page | Partial | Implemented | Done | Data audit / PASS | Live ingestion later |
| R-109 | 40 | Methodology & trust page (20 sections) | methodology page | Missing | Implemented | Done | Code audit / PASS | None |
| R-110 | 41 | Complete bilingual UI, logical CSS, mixed-script bidi | all | Partial | Implemented | Done | Test + language checks / PASS | None |
| R-111 | 42 | Central date module: Jalali/Gregorian, timezone, precision, no fake time, shared use | `core/date.js` | Missing | Implemented | Done | TEST-20/21/22 / PASS | None |
| R-112 | 43 | Money formatter: fixed/range/unknown/zero, toman vs rial, no fake FX conversion | `core/money.js` | Missing | Implemented | Done | TEST-17/18/19/33 / PASS | FX later |
| R-113 | 44 | Share/export/print: link, Web Share, mailto, copy, JSON, CSV (injection-safe), ICS, print views | share service | Partial | Implemented | Done | Unit test / PASS | None |
| R-114 | 45 | Public pages (about, contact, help, FAQ, sources, methodology, submit, suggest source, report, correction, privacy, terms, data rights, accessibility) + footer | static pages | Missing | Implemented | Done | Route tests / PASS | Contact backend later |
| R-115 | 45 | Legal copy marked as draft pending legal review | legal pages | Missing | Marked | Done | Copy audit / PASS | Legal review |
| R-116 | 46 | Empty/loading/error/offline/partial/no-results states, confirm dialogs, toasts, undo where possible | all | Partial | Implemented | Done | Test / PASS | None |
| R-117 | 47 | Dataset ≥60 records (≥30 Iran-related, ≥30 international, ≥6 source patterns, all listed scenarios) | `data/opportunities.js` | Missing | 68 records | Done | Data test / PASS | None |
| R-118 | 47 | Mandatory examples (digital learning grant; Religious Education retrievable from «تربیت دینی»; Moral Education only near-topic) | data, search | Missing | Implemented | Done | TEST-01/02 / PASS | None |
| R-119 | 47 | Test clock / controlled dates | `core/date.js` | Missing | `PN_TEST_CLOCK` override + deterministic base | Done | Unit test / PASS | None |
| R-120 | 48 | Mock services with Promise API, realistic contract, controllable latency/error | `services/*` | Missing | Implemented | Done | Unit test / PASS | Yes |
| R-121 | 48 | FUTURE-API-CONTRACTS.md | docs | Missing | Written | Done | Doc review / PASS | Yes |
| R-122 | 49 | Storage adapter: versioning, migration, invalid JSON, quota, memory fallback, export/delete | `core/store.js` | Missing | Implemented | Done | TEST-49/50 / PASS | None |
| R-123 | 50 | Mock login/register/reset UI, no real auth/password storage, guest mode | auth pages | Missing | Implemented | Done | Code audit + test / PASS | Auth backend later |
| R-124 | 50 | Settings: profile, lang, calendar, timezone, theme, results, alerts, privacy, export/delete | settings page | Missing | Implemented | Done | Test / PASS | None |
| R-125 | 51 | Responsive 320–1920, both languages, no overflow, mobile nav/filters/compare | all CSS | Partial | Implemented with logical properties | Done | Static audit + overflow fixture check; **browser visual check Not Run (no Chromium)** | None |
| R-126 | 52 | WCAG 2.2 AA: semantics, skip link, focus trap/restore, ARIA, errors, reduced motion, contrast | all | Partial | Implemented | Done | Static audit + contrast calc; automated axe **Not Run** | None |
| R-127 | 53 | Performance: local fonts/icons, lazy images, no CDN, optimized payload, debounce | build | Partial | Kept Vazirmatn/Lucide local; lazy earth; no new heavy deps | Done | Build size check / PASS; LCP/CLS/INP **Not measured** | None |
| R-128 | 54 | SEO: per-page title/description, canonical, OG, hreflang, 404, noindex for demo/private | router/head | Missing | Implemented client-side (limits documented) | Done | Code audit / PASS | SSR for full SEO |
| R-129 | 55 | Frontend security: escaping, safe links (http/https only, no credentials), no secrets, external rel, no auto tracking | core/dom, services | Partial | Implemented | Done | Unit/grep test / PASS | None |
| R-130 | 56 | Rule-based smart features (keywords, equivalents, near terms, recommendations, doc Q&A with evidence only) | services | Missing | Implemented; document Q&A answers only from stored evidence | Done | Test / PASS | AI backend later |
| R-131 | 57 | Deferred features documented, no admin/org panels built | DEFERRED-FEATURES.md | Partial | Written; baseline admin code isolated | Done | Doc/code audit / PASS | Yes |
| R-132 | 58 | Public info free, no paywall/analytics; events for future analytics not sent anywhere | all | Done | Maintained | Done | Code audit / PASS | Analytics later |
| R-133 | 59 | Form validation (required, email, URL protocols, lengths, dates, min≤max, focus first invalid, no double submit, unsaved warning) | `core/validate.js`, forms | Partial | Implemented | Done | Unit tests / PASS | None |
| R-134 | 60 | Acceptance tests 01–60 | tests | Missing | Logic tests cover 01–50; browser/visual ones not run | Partial | See TEST-REPORT.md; tests that need a real browser are **Not Run** | Some |
| R-135 | 61 | Browser QA & screenshots | tests/screenshots | Missing | Playwright script updated; Chromium unavailable in this VM | Not Run | Documented in TEST-REPORT.md | None |
| R-136 | 62 | Phases executed in order, status file maintained | PROJECT-STATUS.md | Missing | Written and updated each phase | Done | Git history / PASS | None |
| R-137 | 63 | Delivery docs + ZIP `PajouhNama-Frontend-v2.0.zip`, offline `dist/` | release | Partial | Built | Done | ZIP listing + extraction test / PASS | None |
| R-138 | 64 | Definition of Done items 1–50 | all | Partial | Addressed; exceptions listed in KNOWN-LIMITATIONS / TEST-REPORT | Done | See final report | — |
