import type { Metadata } from "next";
import { Suspense } from "react";
import { localizedMetadata } from "@/domain/site";
import { notFound } from "next/navigation";
import { FoldersView } from "@/components/workspace-extra";
import { PageHeader } from "@/components/ui";
import { opportunities } from "@/domain/catalog";
import { isLocale } from "@/i18n";

export default async function FoldersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const fa = locale === "fa";
  return <><PageHeader eyebrow={fa ? "فضای شخصی" : "Personal workspace"} title={fa ? "پوشه‌ها" : "Folders"} description={fa ? "فرصت‌های ذخیره‌شده را دسته‌بندی کنید؛ پوشه‌ها فقط در همین مرورگر نگه داشته می‌شوند." : "Group saved opportunities; folders are kept only in this browser."} /><Suspense fallback={<p className="container content-section" role="status">…</p>}><FoldersView items={opportunities} locale={locale} /></Suspense></>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/folders", locale === "fa" ? "پوشه‌ها" : "Folders", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}
