import type { Metadata } from "next";
import { localizedMetadata } from "@/domain/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OpportunityGrid, PageHeader } from "@/components/ui";
import { parseSearchFilters, searchCatalog } from "@/domain/search";
import { isLocale } from "@/i18n";

export default async function OpportunitiesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const fa = locale === "fa";
  const result = searchCatalog(parseSearchFilters({ collection: "all", pageSize: "50", sort: "newest" }));
  return (
    <>
      <PageHeader
        eyebrow={fa ? "بانک فرصت‌ها" : "Opportunity bank"}
        title={fa ? "همه فرصت‌های پژوهشی" : "All research opportunities"}
        description={fa ? "فرصت‌های باز، آتی، مستمر و آرشیو را در یک فهرست ببینید. برای فیلتر پیشرفته از صفحه جست‌وجو استفاده کنید." : "Browse open, upcoming, rolling, and archived records. Use search for advanced filters."}
        actions={<Link className="button button-primary" href={`/${locale}/search`}>{fa ? "جست‌وجوی پیشرفته" : "Advanced search"}</Link>}
      />
      <section className="container content-section">
        <OpportunityGrid items={result.items} locale={locale} emptyTitle={fa ? "رکوردی وجود ندارد" : "No records"} />
        {result.total > result.items.length && <p className="form-note">{fa ? `نمایش ${result.items.length} از ${result.total} رکورد؛ برای صفحه‌بندی از جست‌وجو استفاده کنید.` : `Showing ${result.items.length} of ${result.total} records; use search for pagination.`}</p>}
      </section>
    </>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/opportunities", locale === "fa" ? "فرصت‌های پژوهشی" : "Research opportunities", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}
