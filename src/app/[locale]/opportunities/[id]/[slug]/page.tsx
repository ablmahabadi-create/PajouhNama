import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { OpportunityDetail } from "@/components/opportunity-detail";
import { getOpportunity, opportunityPath } from "@/domain/catalog";
import { localizedMetadata } from "@/domain/site";
import { isLocale } from "@/i18n";

interface DetailParams {
  locale: string;
  id: string;
  slug: string;
}

export async function generateMetadata({ params }: { params: Promise<DetailParams> }): Promise<Metadata> {
  const { locale, id, slug } = await params;
  const item = getOpportunity(id);
  if (!item || !isLocale(locale)) return { title: "Not found" };
  const lang = locale === "fa" ? "fa" : "en";
  return localizedMetadata(locale, `/opportunities/${item.id}/${item.slug || slug}`, lang === "fa" ? item.fa : item.en, item.summary[lang]);
}

export default async function OpportunityDetailPage({ params }: { params: Promise<DetailParams> }) {
  const { locale, id, slug } = await params;
  if (!isLocale(locale)) notFound();
  const item = getOpportunity(id);
  if (!item || item.recordType === "need") notFound();
  if (item.slug !== slug) permanentRedirect(opportunityPath(item, locale));
  return <OpportunityDetail item={item} locale={locale} />;
}
