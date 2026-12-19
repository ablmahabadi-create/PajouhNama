import type { Metadata } from "next";
import { localizedMetadata } from "@/domain/site";
import { notFound } from "next/navigation";
import { DisciplineCard } from "@/components/catalog-cards";
import { PageHeader } from "@/components/ui";
import { disciplines } from "@/domain/catalog";
import { isLocale } from "@/i18n";

export default async function DisciplinesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const fa = locale === "fa";
  const roots = disciplines.filter((item) => !item.parent);
  return <><PageHeader eyebrow={fa ? "طبقه‌بندی علم" : "Science classification"} title={fa ? "رشته‌های پژوهشی" : "Research disciplines"} description={fa ? "دسته‌های اصلی و زیررشته‌ها با معادل فارسی و انگلیسی در داده نمونه." : "Top-level fields and subfields with Persian and English equivalents in the demo data."} /><section className="catalog-list container">{roots.map((item) => <DisciplineCard key={item.id} item={item} locale={locale} />)}</section></>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/disciplines", locale === "fa" ? "رشته‌های پژوهشی" : "Research disciplines", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}
