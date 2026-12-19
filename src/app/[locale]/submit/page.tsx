import type { Metadata } from "next";
import { localizedMetadata } from "@/domain/site";
import { notFound } from "next/navigation";
import { InfoRoute } from "@/components/info-page";
import { isLocale } from "@/i18n";
export default async function SubmitPage({ params }: { params: Promise<{ locale: string }> }) { const { locale } = await params; if (!isLocale(locale)) notFound(); return <InfoRoute kind="submit" locale={locale} />; }

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/submit", locale === "fa" ? "معرفی فرصت پژوهشی" : "Suggest a research opportunity", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}
