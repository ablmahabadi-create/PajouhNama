import type { MetadataRoute } from "next";
import { countries, disciplines, opportunities, organizationPath, organizations, programs, opportunityPath } from "@/domain/catalog";
import { siteUrl } from "@/domain/site";
import { locales } from "@/i18n";

export const dynamic = "force-static";

const STATIC_PATHS = [
  "/",
  "/search",
  "/opportunities",
  "/needs",
  "/programs",
  "/organizations",
  "/countries",
  "/disciplines",
  "/compare",
  "/submit",
  "/suggest-link",
  "/sources",
  "/coverage",
  "/methodology",
  "/report",
  "/correction",
  "/about",
  "/contact",
  "/help",
  "/faq",
  "/privacy",
  "/terms",
  "/accessibility",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const entries: MetadataRoute.Sitemap = [];
  for (const locale of locales) {
    for (const path of STATIC_PATHS) {
      entries.push({ url: `${base}/${locale}${path === "/" ? "" : path}`, changeFrequency: "weekly", priority: path === "/" ? 1 : 0.6 });
    }
    for (const item of opportunities) {
      const path = item.recordType === "need" ? `/need/${item.id}/${item.slug}` : opportunityPath(item, locale).replace(/^\/(fa|en)/, "");
      entries.push({ url: `${base}/${locale}${path}`, changeFrequency: "weekly", priority: 0.7 });
    }
    for (const item of organizations) {
      const path = organizationPath(item, locale).replace(/^\/(fa|en)/, "");
      entries.push({ url: `${base}/${locale}${path}`, priority: 0.5 });
    }
    for (const country of countries) {
      entries.push({ url: `${base}/${locale}/country/${country.code}`, priority: 0.5 });
    }
    for (const discipline of disciplines) {
      entries.push({ url: `${base}/${locale}/discipline/${discipline.id}`, priority: 0.5 });
    }
    for (const program of programs) {
      entries.push({ url: `${base}/${locale}/programs/${program.id}`, priority: 0.5 });
    }
  }
  return entries;
}
