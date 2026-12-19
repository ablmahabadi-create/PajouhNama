import type { Metadata } from "next";
import { localizedMetadata } from "@/domain/site";
import { notFound } from "next/navigation";
import { OrganizationCard } from "@/components/catalog-cards";
import { PageHeader } from "@/components/ui";
import { organizations } from "@/domain/catalog";
import { isLocale } from "@/i18n";

export default async function OrganizationsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const fa = locale === "fa";
  return <><PageHeader eyebrow={fa ? "حامیان و سازمان‌ها" : "Funders and organizations"} title={fa ? "سازمان‌های پژوهشی" : "Research organizations"} description={fa ? "تمام سازمان‌های این نسخه فرضی‌اند و برای آزمون رابط کاربری ساخته شده‌اند." : "All organizations in this version are fictional and created for interface testing."} /><section className="catalog-list container">{organizations.map((item) => <OrganizationCard key={item.id} item={item} locale={locale} />)}</section></>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/organizations", locale === "fa" ? "حامیان و سازمان‌ها" : "Funders and organizations", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}
