import type { Metadata } from "next";
import { localizedMetadata } from "@/domain/site";
import { notFound } from "next/navigation";
import { CalendarView } from "@/components/workspace-pages";
import { PageHeader } from "@/components/ui";
import { opportunities } from "@/domain/catalog";
import { isLocale } from "@/i18n";

export default async function CalendarPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const fa = locale === "fa";
  return <><PageHeader eyebrow={fa ? "تقویم پژوهشی" : "Research calendar"} title={fa ? "تقویم و یادآوری‌ها" : "Calendar and reminders"} description={fa ? "مهلت‌های نمونه و وظایف شخصی را روی تقویم جلالی یا میلادی ببینید و خروجی ICS بگیرید." : "See sample deadlines and personal tasks on the Jalali or Gregorian calendar and export ICS."} /><CalendarView items={opportunities} locale={locale} /></>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/calendar", locale === "fa" ? "تقویم و یادآوری" : "Calendar and reminders", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}
