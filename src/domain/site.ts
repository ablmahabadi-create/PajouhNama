import type { Metadata } from "next";
import type { Locale } from "./types";

/**
 * Central URL policy for canonical links, hreflang, sitemap and robots.
 * The demo is noindex by default; set NEXT_PUBLIC_INDEXING=1 and a real
 * NEXT_PUBLIC_SITE_URL only when the site is ready for public indexing.
 */
export function siteUrl(): string {
  const value = process.env.NEXT_PUBLIC_SITE_URL || "https://pajouhnama-demo.invalid";
  return value.replace(/\/+$/, "");
}

export function indexingEnabled(): boolean {
  return process.env.NEXT_PUBLIC_INDEXING === "1";
}

export function demoRobots(): Metadata["robots"] {
  return indexingEnabled()
    ? { index: true, follow: true }
    : { index: false, follow: false, nocache: true };
}

function localizedPath(locale: Locale, path: string): string {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${clean}`;
}

export function localizedMetadata(
  locale: Locale,
  path: string,
  title: string,
  description: string,
): Metadata {
  return {
    title,
    description,
    robots: demoRobots(),
    alternates: {
      canonical: `${siteUrl()}${localizedPath(locale, path)}`,
      languages: {
        fa: `${siteUrl()}${localizedPath("fa", path)}`,
        en: `${siteUrl()}${localizedPath("en", path)}`,
        "x-default": `${siteUrl()}${localizedPath("fa", path)}`,
      },
    },
  };
}
