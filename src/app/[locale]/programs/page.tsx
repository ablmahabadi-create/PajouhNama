import type { Metadata } from "next";
import { localizedMetadata } from "@/domain/site";
import { notFound } from "next/navigation";
import { ProgramCard } from "@/components/catalog-cards";
import { PageHeader } from "@/components/ui";
import { programs } from "@/domain/catalog";
import { isLocale } from "@/i18n";

export default async function ProgramsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const fa = locale === "fa";
  return <><PageHeader eyebrow={fa ? "برنامه‌های چندموضوعی" : "Multi-topic programmes"} title={fa ? "برنامه‌های پژوهشی" : "Research programmes"} description={fa ? "هر موضوع یک رکورد مستقل با کد، شرایط و مهلت جدا دارد." : "Each topic is an independent record with its own code, conditions, and deadline."} /><section className="catalog-list container">{programs.map((item) => <ProgramCard key={item.id} item={item} locale={locale} />)}</section></>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/programs", locale === "fa" ? "برنامه‌ها و دفترچه‌ها" : "Programmes and booklets", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}
