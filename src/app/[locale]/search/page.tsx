import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SearchExperience } from "@/components/search-experience";
import { localizedMetadata } from "@/domain/site";
import { isLocale } from "@/i18n";

export default async function SearchPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  return (
    <Suspense fallback={<p className="container content-section" role="status">…</p>}>
      <SearchExperience locale={rawLocale} />
    </Suspense>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/search", locale === "fa" ? "جست‌وجوی فرصت‌ها" : "Search opportunities", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}
