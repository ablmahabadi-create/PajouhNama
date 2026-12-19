import type { Metadata } from "next";
import { localizedMetadata } from "@/domain/site";
import { notFound } from "next/navigation";
import { CompareExperience } from "@/components/compare-experience";
import { PageHeader } from "@/components/ui";
import { opportunities } from "@/domain/catalog";
import { isLocale } from "@/i18n";

export default async function ComparePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ locale: rawLocale }, query] = await Promise.all([params, searchParams]);
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const fa = locale === "fa";
  const rawIds = Array.isArray(query.id) ? query.id : query.id ? [query.id] : [];
  const initialIds = Array.from(new Set(rawIds.flatMap((value) => value.split(",")).filter(Boolean))).slice(0, 3);
  const items = opportunities;
  return <><PageHeader eyebrow={fa ? "تصمیم آگاهانه" : "Informed decision"} title={fa ? "مقایسه فرصت‌های پژوهشی" : "Compare research opportunities"} description={fa ? "حداقل دو و حداکثر سه فرصت را کنار هم ببینید. مبالغ با ارز متفاوت بدون نرخ تبدیل مقایسه نمی‌شوند." : "Compare at least two and up to three opportunities side by side. Amounts in different currencies are not compared without a valid rate."} /><section className="container content-section"><CompareExperience items={items} initialIds={initialIds} locale={locale} /></section></>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/compare", locale === "fa" ? "مقایسه فرصت‌ها" : "Compare opportunities", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}
