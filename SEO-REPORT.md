# SEO REPORT

Local production build and browser checks cover localized metadata, canonical links, hreflang pairs, robots, sitemap and 404 behavior. The automated SEO workflow test passes.

The final single local Lighthouse run of `/fa` reported **SEO 58**. The demo uses the reserved `.invalid` site URL and `noindex` by default, so this is not a public-site SEO certification. No real domain, deployed crawl, search ranking or indexing approval has been tested.

Before production indexing: set a real `NEXT_PUBLIC_SITE_URL`, enable indexing deliberately, deploy to a Node-compatible host, crawl both locales and verify canonical/hreflang/sitemap responses and old-slug redirects.
