import type { Metadata } from "next";
import { localizedMetadata } from "@/domain/site";
import { notFound } from "next/navigation";
import { SavedOpportunities } from "@/components/workspace-pages";
import { PageHeader } from "@/components/ui";
import { opportunities } from "@/domain/catalog";
import { isLocale } from "@/i18n";

export default async function SavedPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const fa = locale === "fa";
  return <><PageHeader eyebrow={fa ? "فضای شخصی" : "Personal workspace"} title={fa ? "فرصت‌های ذخیره‌شده" : "Saved opportunities"} description={fa ? "ذخیره‌ها پس از تازه‌سازی صفحه در همین مرورگر باقی می‌مانند." : "Saved items persist after refresh in this browser."} /><SavedOpportunities items={opportunities} locale={locale} /></>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/saved", locale === "fa" ? "فرصت‌های ذخیره‌شده" : "Saved opportunities", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}
