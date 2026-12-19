import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CountryDetail } from "@/components/catalog-details";
import { countries, getCountry } from "@/domain/catalog";
import { localizedMetadata } from "@/domain/site";
import { isLocale, locales } from "@/i18n";

interface CountryParams {
  locale: string;
  code: string;
}

export function generateStaticParams() {
  return locales.flatMap((locale) => countries.map((item) => ({ locale, code: item.code })));
}

export async function generateMetadata({ params }: { params: Promise<CountryParams> }): Promise<Metadata> {
  const { locale, code } = await params;
  const item = getCountry(code);
  if (!item || !isLocale(locale)) return { title: "Not found" };
  return localizedMetadata(locale, `/country/${item.code}`, item[locale], item.region[locale]);
}

export default async function CountryPage({ params }: { params: Promise<CountryParams> }) {
  const { locale: rawLocale, code } = await params;
  if (!isLocale(rawLocale)) notFound();
  const item = getCountry(code);
  if (!item) notFound();
  return <CountryDetail item={item} locale={rawLocale} />;
}
