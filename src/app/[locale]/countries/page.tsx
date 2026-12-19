import type { Metadata } from "next";
import { localizedMetadata } from "@/domain/site";
import { notFound } from "next/navigation";
import { CountryCard } from "@/components/catalog-cards";
import { PageHeader } from "@/components/ui";
import { countries } from "@/domain/catalog";
import { isLocale } from "@/i18n";

export default async function CountriesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const fa = locale === "fa";
  return <><PageHeader eyebrow={fa ? "جغرافیای پژوهش" : "Research geography"} title={fa ? "کشورها و مناطق" : "Countries and regions"} description={fa ? "کشور حامی، کشور میزبان و محل اجرای پروژه مفاهیم جداگانه‌ای هستند." : "Sponsor country, host country, and project execution country are separate concepts."} /><section className="catalog-list container">{countries.map((item) => <CountryCard key={item.code} item={item} locale={locale} />)}</section></>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/countries", locale === "fa" ? "کشورها" : "Countries", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}
