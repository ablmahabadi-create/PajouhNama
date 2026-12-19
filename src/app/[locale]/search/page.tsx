import type { Metadata } from "next";
import { localizedMetadata } from "@/domain/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
import { OpportunityGrid, PageHeader } from "@/components/ui";
import { SaveSearchButton } from "@/components/workspace-extra";
import { countries, disciplines, opportunities } from "@/domain/catalog";
import { nearMatches, parseSearchFilters, searchCatalog } from "@/domain/search";
import { isLocale } from "@/i18n";

type Params = Record<string, string | string[] | undefined>;

function hrefWithPage(base: string, params: Params, page: number): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) value.forEach((item) => query.append(key, item));
    else query.set(key, value);
  }
  query.set("page", String(page));
  return `${base}?${query.toString()}`;
}

export default async function SearchPage({
  params: routeParams,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Params>;
}) {
  const [{ locale: rawLocale }, params] = await Promise.all([routeParams, searchParams]);
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const fa = locale === "fa";
  const filters = parseSearchFilters(params);
  const result = searchCatalog(filters);
  const base = `/${locale}/search`;
  const selected = (key: string, value: string) => {
    const current = params[key];
    return Array.isArray(current) ? current.includes(value) : current === value;
  };
  const types = Array.from(new Set(opportunities.map((item) => item.opportunityType))).slice(0, 14);
  const reversedRange = Boolean(filters.dueFrom && filters.dueTo && filters.dueFrom > filters.dueTo);
  const near = filters.q && !filters.expand ? nearMatches(filters) : [];
  const expandHref = (() => {
    const query = new URLSearchParams();
    if (filters.q) query.set("q", filters.q);
    if (filters.collection && filters.collection !== "all") query.set("collection", filters.collection);
    filters.countries.forEach((code) => query.append("country", code));
    filters.disciplines.forEach((id) => query.append("discipline", id));
    filters.types.forEach((type) => query.append("type", type));
    if (filters.dueFrom) query.set("dueFrom", filters.dueFrom);
    if (filters.dueTo) query.set("dueTo", filters.dueTo);
    if (filters.sort !== "relevance") query.set("sort", filters.sort);
    query.set("expand", filters.expand ? "0" : "1");
    return `${base}?${query.toString()}`;
  })();

  return (
    <>
      <PageHeader
        eyebrow={fa ? "موتور جست‌وجوی پژوهشی" : "Research discovery"}
        title={fa ? "جست‌وجوی فرصت‌های پژوهشی" : "Search research opportunities"}
        description={fa ? "عبارت را به فارسی یا انگلیسی بنویسید و فیلترها را ترکیب کنید. همه نتایج از داده نمونه محلی محاسبه می‌شوند." : "Search in Persian or English and combine filters. Results are calculated locally from the demo dataset."}
      />
      <form className="search-layout container content-section" action={base} method="get">
        <aside className="filter-panel" aria-label={fa ? "فیلترها" : "Filters"}>
          <h2>{fa ? "فیلترها" : "Filters"}</h2>
          <div className="field">
            <label htmlFor="search-query">{fa ? "عبارت جست‌وجو" : "Search query"}</label>
            <input className="input" id="search-query" type="search" name="q" defaultValue={filters.q} placeholder={fa ? "مثلاً تربیت دینی یا energy" : "e.g. religious education or energy"} />
          </div>
          <div className="field" style={{ marginBlockStart: 14 }}>
            <label htmlFor="collection">{fa ? "نوع مجموعه" : "Collection"}</label>
            <select className="select" id="collection" name="collection" defaultValue={filters.collection}>
              <option value="all">{fa ? "همه موارد" : "All records"}</option>
              <option value="open">{fa ? "فرصت‌های باز" : "Open opportunities"}</option>
              <option value="needs">{fa ? "نیازهای پژوهشی" : "Research needs"}</option>
              <option value="upcoming">{fa ? "فراخوان‌های آتی" : "Upcoming calls"}</option>
              <option value="rolling">{fa ? "پذیرش مستمر" : "Rolling acceptance"}</option>
              <option value="closed">{fa ? "فراخوان‌های بسته" : "Closed calls"}</option>
              <option value="archive">{fa ? "آرشیو پروژه‌ها" : "Project archive"}</option>
            </select>
          </div>
          <details className="filter-group" open>
            <summary>{fa ? "کشور" : "Country"}</summary>
            <div className="filter-options">
              {countries.map((country) => (
                <label key={country.code}><input type="checkbox" name="country" value={country.code} defaultChecked={selected("country", country.code)} />{country[locale]}</label>
              ))}
            </div>
          </details>
          <details className="filter-group">
            <summary>{fa ? "رشته پژوهشی" : "Discipline"}</summary>
            <div className="filter-options">
              {disciplines.filter((item) => !item.parent).map((discipline) => (
                <label key={discipline.id}><input type="checkbox" name="discipline" value={discipline.id} defaultChecked={selected("discipline", discipline.id)} />{discipline[locale]}</label>
              ))}
            </div>
          </details>
          <details className="filter-group">
            <summary>{fa ? "نوع فرصت" : "Opportunity type"}</summary>
            <div className="filter-options">
              {types.map((type) => <label key={type}><input type="checkbox" name="type" value={type} defaultChecked={selected("type", type)} />{type.replaceAll("_", " ")}</label>)}
            </div>
          </details>
          <details className="filter-group" open>
            <summary>{fa ? "بازه مهلت" : "Deadline range"}</summary>
            <div style={{ display: "grid", gap: 12, paddingBlockStart: 12 }}>
              <JalaliDatePicker name="dueFrom" label={fa ? "مهلت از" : "Deadline from"} value={filters.dueFrom} locale={locale} />
              <JalaliDatePicker name="dueTo" label={fa ? "مهلت تا" : "Deadline to"} value={filters.dueTo} locale={locale} />
            </div>
          </details>
          <div className="filter-actions">
            <button className="button button-primary" type="submit">{fa ? "اعمال فیلترها" : "Apply filters"}</button>
            <Link className="button button-ghost" href={base}>{fa ? "پاک کردن همه" : "Clear all"}</Link>
          </div>
        </aside>
        <section aria-label={fa ? "نتایج جست‌وجو" : "Search results"}>
          {reversedRange && <p className="field-error" role="alert">{fa ? "بازه مهلت معکوس است: «مهلت از» باید قبل از «مهلت تا» باشد." : "The deadline range is reversed: Deadline from must be before Deadline to."}</p>}
          <div className="results-toolbar">
            <span className="results-count" role="status">{fa ? `${result.total.toLocaleString("fa-IR")} نتیجه` : `${result.total} results`}</span>
            <label className="field" style={{ minWidth: 180 }}>
              <span className="visually-hidden">{fa ? "ترتیب نتایج" : "Sort results"}</span>
              <select className="sort-select" name="sort" defaultValue={filters.sort} aria-label={fa ? "ترتیب نتایج" : "Sort results"}>
                <option value="relevance">{fa ? "مرتبط‌ترین" : "Most relevant"}</option>
                <option value="deadline">{fa ? "نزدیک‌ترین مهلت" : "Nearest deadline"}</option>
                <option value="newest">{fa ? "تازه‌ترین" : "Newest"}</option>
                <option value="alpha">{fa ? "الفبا" : "Alphabetical"}</option>
                <option value="amountDesc">{fa ? "بیشترین حمایت" : "Highest funding"}</option>
                <option value="amountAsc">{fa ? "کمترین حمایت" : "Lowest funding"}</option>
              </select>
            </label>
            <button className="button button-outline button-small" type="submit">{fa ? "اعمال" : "Apply"}</button>
          </div>
          <SaveSearchButton locale={locale} filters={filters} />
          {filters.q && (
            <div className="search-expansion">
              <Link className="button button-ghost button-small" href={expandHref}>
                {filters.expand
                  ? fa
                    ? "غیرفعال کردن گسترش جست‌وجو (موضوعات نزدیک)"
                    : "Turn off query expansion (close topics)"
                  : fa
                    ? "گسترش جست‌وجو به موضوعات نزدیک"
                    : "Expand search to close topics"}
              </Link>
              {filters.expand && (
                <p className="form-note">
                  {fa
                    ? "گسترش جست‌وجو فعال است؛ نتایج شامل موضوعات نزدیک هم می‌شوند."
                    : "Query expansion is on; results also include close topics."}
                </p>
              )}
            </div>
          )}
          <OpportunityGrid
            items={result.items}
            locale={locale}
            emptyTitle={fa ? "نتیجه‌ای پیدا نشد" : "No results found"}
            emptyDescription={fa ? "عبارت یا فیلترها را تغییر دهید یا همه فیلترها را پاک کنید." : "Try changing the query or filters, or clear all filters."}
          />
          {near.length > 0 && (
            <section className="near-topics" aria-label={fa ? "موضوعات نزدیک" : "Close topics"}>
              <div className="section-head">
                <div>
                  <h2>{fa ? "موضوعات نزدیک (خارج از تطبیق دقیق)" : "Close topics (not an exact match)"}</h2>
                  <p>
                    {fa
                      ? "این موارد موضوع مرتبط دارند ولی تطبیق دقیق جست‌وجوی شما نیستند. برای دیدن آن‌ها در نتایج، گسترش جست‌وجو را فعال کنید."
                      : "These items cover a related topic but are not an exact match. Turn on query expansion to include them in the results."}
                  </p>
                </div>
              </div>
              <ul className="near-topics-list">
                {near.map((item) => (
                  <li key={item.id}>
                    <Link href={`/${locale}/${item.recordType === "need" ? "need" : "opportunities"}/${item.id}/${item.slug}`}>
                      {locale === "fa" ? item.fa : item.en}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {result.totalPages > 1 && (
            <nav className="pagination" aria-label={fa ? "صفحه‌بندی نتایج" : "Results pagination"}>
              {result.page > 1 && <Link href={hrefWithPage(base, params, result.page - 1)}>{fa ? "قبلی" : "Previous"}</Link>}
              {Array.from({ length: result.totalPages }, (_, index) => index + 1).map((page) =>
                page === result.page ? <span className="current" key={page} aria-current="page">{page}</span> : <Link key={page} href={hrefWithPage(base, params, page)}>{page}</Link>,
              )}
              {result.page < result.totalPages && <Link href={hrefWithPage(base, params, result.page + 1)}>{fa ? "بعدی" : "Next"}</Link>}
            </nav>
          )}
        </section>
      </form>
    </>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/search", locale === "fa" ? "جست‌وجوی فرصت‌ها" : "Search opportunities", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}
