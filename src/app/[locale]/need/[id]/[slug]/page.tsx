import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { OpportunityDetail } from "@/components/opportunity-detail";
import { getOpportunity, opportunities, opportunityPath } from "@/domain/catalog";
import { localizedMetadata } from "@/domain/site";
import { isLocale, locales } from "@/i18n";

interface DetailParams {
  locale: string;
  id: string;
  slug: string;
}

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    opportunities
      .filter((item) => item.recordType === "need")
      .map((item) => ({ locale, id: item.id, slug: item.slug })),
  );
}

export async function generateMetadata({ params }: { params: Promise<DetailParams> }): Promise<Metadata> {
  const { locale, id } = await params;
  const item = getOpportunity(id);
  if (!item || !isLocale(locale)) return { title: "Not found" };
  const lang = locale === "fa" ? "fa" : "en";
  return localizedMetadata(locale, `/need/${item.id}/${item.slug}`, lang === "fa" ? item.fa : item.en, item.summary[lang]);
}

export default async function NeedDetailPage({ params }: { params: Promise<DetailParams> }) {
  const { locale, id, slug } = await params;
  if (!isLocale(locale)) notFound();
  const item = getOpportunity(id);
  if (!item || item.recordType !== "need") notFound();
  if (item.slug !== slug) permanentRedirect(opportunityPath(item, locale));
  return <OpportunityDetail item={item} locale={locale} />;
}
