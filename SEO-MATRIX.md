# SEO MATRIX

| Requirement | Implementation | Status |
| --- | --- | --- |
| Localized titles/descriptions | `localizedMetadata` and route metadata | Implemented; browser SEO test passes |
| Canonical and reciprocal hreflang | `src/domain/site.ts`, route metadata | Implemented for existing fa/en pairs |
| Demo noindex | `NEXT_PUBLIC_INDEXING=0` default | Implemented; public indexing is intentionally disabled |
| Sitemap | `src/app/sitemap.ts` | Public static/detail URLs only; private workspace addresses excluded |
| Robots | `src/app/robots.ts` | Demo disallows indexing by default |
| 404 status | localized/root not-found routes | Browser test verifies a real 404 |
| Old hash links | `legacy-hash-bridge.tsx` and middleware | Browser migration test passes |
| Public deployment indexing | Not performed | Deferred until a real non-demo domain is configured |

The local Lighthouse SEO score is reported separately in `SEO-REPORT.md`; it is not a public search ranking claim.
