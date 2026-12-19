import type { Metadata } from "next";
import { localizedMetadata } from "@/domain/site";
import { notFound } from "next/navigation";
import { HistoryView } from "@/components/workspace-extra";
import { PageHeader } from "@/components/ui";
import { opportunities } from "@/domain/catalog";
import { isLocale } from "@/i18n";

export default async function HistoryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const fa = locale === "fa";
  return <><PageHeader eyebrow={fa ? "تاریخچه شخصی" : "Personal history"} title={fa ? "بازدیدهای اخیر" : "Recent views"} description={fa ? "صفحات جزئیات بازشده را در همین مرورگر ببینید." : "See detail pages opened in this browser."} /><HistoryView items={opportunities} locale={locale} /></>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/history", locale === "fa" ? "بازدیدهای اخیر" : "Recent views", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}
