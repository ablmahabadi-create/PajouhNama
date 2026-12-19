import type { Metadata } from "next";
import { localizedMetadata } from "@/domain/site";
import { notFound } from "next/navigation";
import { ProfileForm } from "@/components/workspace-pages";
import { PageHeader } from "@/components/ui";
import { isLocale } from "@/i18n";

export default async function ProfilePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const fa = locale === "fa";
  return <><PageHeader eyebrow={fa ? "پروفایل" : "Profile"} title={fa ? "پروفایل پژوهشگر" : "Researcher profile"} description={fa ? "اطلاعات اختیاری و غیrahساسی را فقط در این مرورگر نگهداری کنید." : "Keep optional, non-sensitive information in this browser only."} /><ProfileForm locale={locale} /></>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/profile", locale === "fa" ? "پروفایل پژوهشگر" : "Researcher profile", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}
