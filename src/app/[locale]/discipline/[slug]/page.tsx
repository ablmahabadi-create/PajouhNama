import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DisciplineDetail } from "@/components/catalog-details";
import { disciplines, getDiscipline } from "@/domain/catalog";
import { localizedMetadata } from "@/domain/site";
import { isLocale, locales } from "@/i18n";

interface DisciplineParams {
  locale: string;
  slug: string;
}

export function generateStaticParams() {
  return locales.flatMap((locale) => disciplines.map((item) => ({ locale, slug: item.id })));
}

export async function generateMetadata({ params }: { params: Promise<DisciplineParams> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const item = getDiscipline(slug);
  if (!item || !isLocale(locale)) return { title: "Not found" };
  return localizedMetadata(locale, `/discipline/${item.id}`, item[locale], item.desc?.[locale] || "");
}

export default async function DisciplinePage({ params }: { params: Promise<DisciplineParams> }) {
  const { locale: rawLocale, slug } = await params;
  if (!isLocale(rawLocale)) notFound();
  const item = getDiscipline(slug);
  if (!item) notFound();
  return <DisciplineDetail item={item} locale={rawLocale} />;
}
