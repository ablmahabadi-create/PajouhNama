import type { MetadataRoute } from "next";
import { indexingEnabled, siteUrl } from "@/domain/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  if (!indexingEnabled()) {
    return {
      rules: { userAgent: "*", disallow: "/" },
      sitemap: `${base}/sitemap.xml`,
      host: base,
    };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/fa/workspace", "/en/workspace", "/fa/saved", "/en/saved", "/fa/planner", "/en/planner", "/fa/profile", "/en/profile", "/fa/settings", "/en/settings"] },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
