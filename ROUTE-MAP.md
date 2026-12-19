# ROUTE MAP — active Next.js routes

All public routes have `/fa` and `/en` variants unless noted.

| Area | Routes |
| --- | --- |
| Home | `/[locale]` |
| Discovery | `/[locale]/search`, `/[locale]/opportunities`, `/[locale]/needs` |
| Details | `/[locale]/opportunities/[id]/[slug]`, `/[locale]/need/[id]/[slug]`, `/[locale]/programs/[id]` |
| Taxonomy | `/[locale]/organizations`, `/[locale]/organization/[id]/[slug]`, `/[locale]/countries`, `/[locale]/country/[code]`, `/[locale]/disciplines`, `/[locale]/discipline/[slug]` |
| Personal workspace | `/[locale]/workspace`, `/[locale]/saved`, `/[locale]/folders`, `/[locale]/folders?folder=<id>` (static-export safe folder detail), `/[locale]/saved-searches`, `/[locale]/watchlist`, `/[locale]/history`, `/[locale]/notifications`, `/[locale]/profile`, `/[locale]/settings` |
| Planning/comparison | `/[locale]/compare`, `/[locale]/planner`, `/[locale]/calendar` |
| Public forms/info | `/[locale]/submit`, `/[locale]/suggest-link`, `/[locale]/report`, `/[locale]/correction`, `/[locale]/sources`, `/[locale]/coverage`, `/[locale]/methodology`, `/[locale]/about`, `/[locale]/contact`, `/[locale]/help`, `/[locale]/faq`, `/[locale]/privacy`, `/[locale]/terms`, `/[locale]/accessibility` |
| System | `/[locale]/not-found`, root `not-found`, `robots.txt`, `sitemap.xml` |

`/opportunity/[locale]`-style legacy hash fragments are bridged to clean localized paths. Private workspace URLs are intentionally excluded from the sitemap. Dynamic records come from the local fixtures; an unknown ID returns the localized 404.
