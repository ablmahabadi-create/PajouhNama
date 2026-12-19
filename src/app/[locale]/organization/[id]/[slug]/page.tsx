import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrganizationDetail } from "@/components/catalog-details";
import { getOrganization, organizations, organizationPath } from "@/domain/catalog";
import { localizedMetadata } from "@/domain/site";
import { isLocale, locales } from "@/i18n";

interface OrgParams {
  locale: string;
  id: string;
  slug: string;
}

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    organizations.map((item) => ({
      locale,
      id: item.id,
      slug: item.en.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    })),
  );
}

export async function generateMetadata({ params }: { params: Promise<OrgParams> }): Promise<Metadata> {
  const { locale, id } = await params;
  const item = getOrganization(id);
  if (!item || !isLocale(locale)) return { title: "Not found" };
  return localizedMetadata(locale, organizationPath(item, locale).replace(/^\/(fa|en)/, ""), item[locale], item.desc[locale]);
}

export default async function OrganizationPage({ params }: { params: Promise<OrgParams> }) {
  const { locale: rawLocale, id } = await params;
  if (!isLocale(rawLocale)) notFound();
  const item = getOrganization(id);
  if (!item) notFound();
  return <OrganizationDetail item={item} locale={rawLocale} />;
}
