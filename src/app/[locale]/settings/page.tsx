import type { Metadata } from "next";
import { localizedMetadata } from "@/domain/site";
import { notFound } from "next/navigation";
import { SettingsForm } from "@/components/workspace-pages";
import { PageHeader } from "@/components/ui";
import { isLocale } from "@/i18n";

export default async function SettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const fa = locale === "fa";
  return <><PageHeader eyebrow={fa ? "تنظیمات" : "Settings"} title={fa ? "تنظیمات و حریم داده" : "Settings and data privacy"} description={fa ? "پوسته، خروجی و پاک کردن داده محلی را مدیریت کنید." : "Manage your theme, data export, and local data deletion."} /><SettingsForm locale={locale} /></>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/settings", locale === "fa" ? "تنظیمات" : "Settings", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}
