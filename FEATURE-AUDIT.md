# FEATURE AUDIT — PajouhNama Frontend v3

Date: 2026-12-18
Scope: active Next.js frontend only. Statuses describe this working tree, not the old v2 document.

| Area | Active implementation | Status |
| --- | --- | --- |
| Localized routing and shell | `src/app/[locale]/`, `site-shell.tsx`, middleware and hash bridge | Implemented; representative browser checks pass |
| Home and discovery | Localized home, search, opportunities and needs catalogs | Implemented; unit/browser search flows pass |
| Catalog details | Opportunity/need/program, organization, country and discipline routes | Implemented; 274-link crawl passes |
| Search and filters | Bilingual normalization, synonyms, filters, sorting and pagination | Partially verified; mandatory edge-case matrix remains |
| Dates and money | Jalali picker/conversion, deadline handling, ICS and amount formatting | Partially verified; timezone/DST/full picker review remains |
| Saved items and folders | Local saved IDs, folders, notes and multi-folder assignment | Implemented; reload/browser flow passes |
| Compare | Two/three-item comparison and differences-only mode | Implemented; browser flow passes |
| Planner/calendar | Local tasks, Jalali/Gregorian input, calendar and ICS export | Implemented; representative browser/unit flows pass |
| Saved searches/notifications | Local saved filters, rename/share/run and sample notifications | Implemented; browser flow passes; real alerts deferred |
| Profile/settings/history | Local profile, preferences, history and export/delete controls | Partially verified; full migration/privacy matrix remains |
| Public forms | Contact, report, correction, submission and link suggestion | Implemented locally with validation; no real submission |
| Information/legal pages | About, help, FAQ, sources, methodology, privacy, terms and accessibility | Implemented; content still requires product/legal review |
| Responsive/themes/accessibility | RTL/LTR, light/dark tokens, responsive CSS and axe checks | Partially verified; full manual/cross-browser audit remains |
| SEO | Metadata, canonical/hreflang, robots, sitemap and 404 | Implemented for demo policy; public deployment not tested |
| Backend/admin/live integrations | Not present | Deferred / Not Testable in Frontend-Only Phase |

## Reference code

Root legacy JavaScript, `src/legacy-pages/` and `legacy-offline/` are retained as inactive reference material. They are not counted as active v3 features and must not replace the App Router routes.
