import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FolderDetailView } from "@/components/workspace-extra";
import { localizedMetadata } from "@/domain/site";
import { isLocale } from "@/i18n";
import { opportunities } from "@/domain/catalog";

interface FolderParams {
  locale: string;
  id: string;
}

// Folder names are private, browser-local data and must never enter metadata.
export async function generateMetadata({ params }: { params: Promise<FolderParams> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(
    locale,
    "/folders",
    locale === "fa" ? "پوشه شخصی" : "Personal folder",
    locale === "fa" ? "فضای شخصی محلی پژوه‌نما" : "Local PajouhNama personal workspace",
  );
}

export default async function FolderDetailPage({ params }: { params: Promise<FolderParams> }) {
  const { locale: rawLocale, id } = await params;
  if (!isLocale(rawLocale)) notFound();
  return <FolderDetailView items={opportunities} locale={rawLocale} folderId={id} />;
}
