# KNOWN LIMITATIONS

- Frontend-only demo with fictional fixtures; no live catalog or verified official calls.
- No backend, database, real authentication, admin/editorial panel or server persistence.
- Personal state is browser-local and can be lost when site data is cleared; no multi-device sync.
- Forms do not really submit to a server and suggestions are not published as approved opportunities.
- Full TEST-01–TEST-68, manual accessibility, cross-browser, migration/quota/corrupt-storage and deployed performance/SEO reviews are not complete.
- The legacy offline app is reference material; its old execution is not verified and it is not the active product.
- The source ZIP has been extracted and tested locally; the actual GitHub Actions artifact/run still needs verification after push.
- `npm audit` is not clean. Remaining advisories affect the pinned Next.js/next-intl/Zod and Vitest toolchain; full major-version migrations were not included in this frontend refresh and need security review before public deployment.

See `TEST-REPORT.md` and `DEFERRED-FEATURES.md` for the exact status.
