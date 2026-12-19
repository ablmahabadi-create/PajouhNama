import type { Metadata } from "next";
import { localizedMetadata } from "@/domain/site";
import { notFound } from "next/navigation";
import { NotificationsView } from "@/components/workspace-extra";
import { PageHeader } from "@/components/ui";
import { isLocale } from "@/i18n";

export default async function NotificationsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const fa = locale === "fa";
  return <><PageHeader eyebrow={fa ? "مرکز اعلان" : "Notification center"} title={fa ? "اعلان‌های محلی" : "Local notifications"} description={fa ? "اعلان‌های نمونه دیده‌بان را بخوانید و مدیریت کنید؛ ارسال واقعی وجود ندارد." : "Read and manage sample watchlist alerts; nothing is sent for real."} /><NotificationsView locale={locale} /></>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/notifications", locale === "fa" ? "اعلان‌های محلی" : "Local notifications", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}
