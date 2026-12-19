import type { Metadata } from "next";
import { localizedMetadata } from "@/domain/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OpportunityGrid, PageHeader } from "@/components/ui";
import { opportunities } from "@/domain/catalog";
import { isLocale } from "@/i18n";

export default async function NeedsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const fa = locale === "fa";
  const needs = opportunities.filter((item) => item.recordType === "need");
  return (
    <>
      <PageHeader
        eyebrow={fa ? "بانک مستقل نیازها" : "Independent needs bank"}
        title={fa ? "نیازهای پژوهشی" : "Research needs"}
        description={fa ? "نیاز پژوهشی لزوماً فراخوان دارای بودجه نیست. این فهرست را از فرصت‌های باز جدا نگه داشته‌ایم." : "A research need is not necessarily a funded call. This list is kept separate from open opportunities."}
        actions={<Link className="button button-outline" href={`/${locale}/search?collection=needs`}>{fa ? "جست‌وجو و فیلتر" : "Search and filter"}</Link>}
      />
      <section className="container content-section"><OpportunityGrid items={needs} locale={locale} emptyTitle={fa ? "نیازی ثبت نشده" : "No needs recorded"} /></section>
    </>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/needs", locale === "fa" ? "نیازهای پژوهشی" : "Research needs", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}
