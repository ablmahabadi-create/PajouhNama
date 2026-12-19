import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProgramDetail } from "@/components/catalog-details";
import { getProgram, label } from "@/domain/catalog";
import { localizedMetadata } from "@/domain/site";
import { isLocale } from "@/i18n";

interface ProgramParams {
  locale: string;
  id: string;
}

export async function generateMetadata({ params }: { params: Promise<ProgramParams> }): Promise<Metadata> {
  const { locale, id } = await params;
  const item = getProgram(id);
  if (!item || !isLocale(locale)) return { title: "Not found" };
  return localizedMetadata(locale, `/programs/${item.id}`, label(item.name, locale), label(item.intro, locale));
}

export default async function ProgramPage({ params }: { params: Promise<ProgramParams> }) {
  const { locale: rawLocale, id } = await params;
  if (!isLocale(rawLocale)) notFound();
  const item = getProgram(id);
  if (!item) notFound();
  return <ProgramDetail item={item} locale={rawLocale} />;
}
