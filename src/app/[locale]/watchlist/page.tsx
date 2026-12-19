import type { Metadata } from "next";
import { localizedMetadata } from "@/domain/site";
import { notFound } from "next/navigation";
import { WatchlistView } from "@/components/workspace-extra";
import { PageHeader } from "@/components/ui";
import { opportunities } from "@/domain/catalog";
import { isLocale } from "@/i18n";

export default async function WatchlistPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const fa = locale === "fa";
  return <><PageHeader eyebrow={fa ? "دیده‌بان پژوهشی" : "Research watchlist"} title={fa ? "دیده‌بان" : "Watchlist"} description={fa ? "فرصت‌های تحت نظر را دنبال کنید و اعلان نمونه محلی بسازید." : "Follow opportunities and generate local sample alerts."} /><WatchlistView items={opportunities} locale={locale} /></>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/watchlist", locale === "fa" ? "دیده‌بان" : "Watchlist", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}
