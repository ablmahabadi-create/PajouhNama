import type { Metadata } from "next";
import { localizedMetadata } from "@/domain/site";
import { notFound } from "next/navigation";
import { SavedSearchesView } from "@/components/workspace-extra";
import { PageHeader } from "@/components/ui";
import { isLocale } from "@/i18n";

export default async function SavedSearchesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const fa = locale === "fa";
  return <><PageHeader eyebrow={fa ? "جست‌وجوی ذخیره‌شده" : "Saved searches"} title={fa ? "جست‌وجوهای ذخیره‌شده" : "Saved searches"} description={fa ? "فیلترهای ذخیره‌شده را دوباره اجرا کنید؛ داده فقط در مرورگر شماست." : "Re-run saved filters; data stays in your browser."} /><SavedSearchesView locale={locale} /></>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/saved-searches", locale === "fa" ? "جست‌وجوهای ذخیره‌شده" : "Saved searches", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}
