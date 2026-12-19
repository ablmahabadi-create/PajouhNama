import Link from "next/link";
import { disciplines, opportunities } from "@/domain/catalog";
import type { Country, Discipline, Locale, Organization, Program } from "@/domain/types";
import { Breadcrumbs, OpportunityGrid, PageHeader } from "./ui";

function relatedGrid(items: typeof opportunities, locale: Locale, empty: string) {
  return <OpportunityGrid items={items.slice(0, 6)} locale={locale} emptyTitle={empty} />;
}

export function OrganizationDetail({ item, locale }: { item: Organization; locale: Locale }) {
  const fa = locale === "fa";
  const related = opportunities.filter((opportunity) =>
    [opportunity.sponsorId, opportunity.publisherId, opportunity.hostId].includes(item.id),
  );
  return <>
    <Breadcrumbs locale={locale} items={[{ href: `/${locale}/organizations`, label: fa ? "سازمان‌ها" : "Organizations" }, { label: item[locale] }]} />
    <PageHeader eyebrow={fa ? "صفحه سازمان" : "Organization page"} title={item[locale]} description={item.desc[locale]} actions={<span className="type-badge">{fa ? "سازمان فرضی" : "Fictional organization"}</span>} />
    <div className="detail-layout container content-section">
      <section className="panel"><h2>{fa ? "معرفی و نقش‌ها" : "About and roles"}</h2><p>{item.desc[locale]}</p><dl className="meta-list"><div><dt>{fa ? "نوع" : "Type"}</dt><dd>{item.type || "—"}</dd></div><div><dt>{fa ? "کشور" : "Country"}</dt><dd>{item.country}</dd></div><div><dt>{fa ? "نقش‌ها" : "Roles"}</dt><dd>{item.roles?.join(", ") || "—"}</dd></div><div><dt>{fa ? "وب‌سایت نمونه" : "Sample website"}</dt><dd>{item.website ? <a href={item.website} target="_blank" rel="noopener noreferrer">{item.website}</a> : "—"}</dd></div></dl></section>
      <aside className="detail-sidebar"><section className="panel"><h2>{fa ? "حوزه فعالیت" : "Fields"}</h2><p>{item.fields?.join(", ") || "—"}</p>{item.email && <p>{fa ? "تماس نمونه" : "Sample contact"}: <a href={`mailto:${item.email}`}>{item.email}</a></p>}</section></aside>
    </div>
    <section className="section-sm container"><div className="section-head"><h2>{fa ? "فرصت‌های مرتبط با این سازمان" : "Opportunities related to this organization"}</h2></div>{relatedGrid(related, locale, fa ? "فرصتی برای این سازمان ثبت نشده" : "No opportunities for this organization")}</section>
  </>;
}

export function CountryDetail({ item, locale }: { item: Country; locale: Locale }) {
  const fa = locale === "fa";
  const related = opportunities.filter((opportunity) =>
    opportunity.country === item.code || opportunity.hostCountries?.includes(item.code) || opportunity.eligibleProjectCountries?.includes(item.code),
  );
  return <>
    <Breadcrumbs locale={locale} items={[{ href: `/${locale}/countries`, label: fa ? "کشورها" : "Countries" }, { label: item[locale] }]} />
    <PageHeader eyebrow={fa ? "صفحه کشور" : "Country page"} title={item[locale]} description={`${item.region[locale]} · ${item.continent[locale]}`} />
    <div className="detail-layout container content-section"><section className="panel"><h2>{fa ? "پوشش داده" : "Data coverage"}</h2><p>{fa ? "این صفحه فرصت‌های مرتبط با کشور حامی، میزبان یا محل اجرای پروژه را جداگانه نمایش می‌دهد." : "This page keeps opportunities related to sponsor, host, and project execution countries distinct."}</p><dl className="meta-list"><div><dt>{fa ? "کد کشور" : "Country code"}</dt><dd>{item.code.toUpperCase()}</dd></div><div><dt>{fa ? "منطقه" : "Region"}</dt><dd>{item.region[locale]}</dd></div></dl></section><aside className="detail-sidebar"><section className="panel"><h2>{fa ? "جست‌وجوی مرتبط" : "Related search"}</h2><Link className="button button-outline" href={`/${locale}/search?country=${item.code}`}>{fa ? "دیدن نتایج" : "View results"}</Link></section></aside></div>
    <section className="section-sm container"><div className="section-head"><h2>{fa ? "فرصت‌های مرتبط" : "Related opportunities"}</h2></div>{relatedGrid(related, locale, fa ? "داده‌ای برای این کشور ثبت نشده" : "No data for this country")}</section>
  </>;
}

export function DisciplineDetail({ item, locale }: { item: Discipline; locale: Locale }) {
  const fa = locale === "fa";
  const children = disciplines.filter((child) => child.parent === item.id);
  const related = opportunities.filter((opportunity) => [opportunity.primaryDiscipline, ...(opportunity.secondaryDisciplines || []), ...(opportunity.subDisciplines || [])].includes(item.id));
  return <>
    <Breadcrumbs locale={locale} items={[{ href: `/${locale}/disciplines`, label: fa ? "رشته‌ها" : "Disciplines" }, { label: item[locale] }]} />
    <PageHeader eyebrow={fa ? "صفحه رشته" : "Discipline page"} title={item[locale]} description={item.desc?.[locale] || (fa ? "زیررشته‌ها و فرصت‌های این حوزه." : "Subfields and opportunities in this field.")} />
    <div className="detail-layout container content-section"><section className="panel"><h2>{fa ? "زیررشته‌ها و کلیدواژه‌ها" : "Subfields and keywords"}</h2><div>{children.length ? children.map((child) => <Link key={child.id} href={`/${locale}/discipline/${child.id}`}>{child[locale]}</Link>) : (fa ? "زیررشته‌ای ثبت نشده" : "No subfields recorded")}</div><p>{[...(item.keywordsFa || []), ...(item.keywordsEn || [])].join(" · ") || "—"}</p></section><aside className="detail-sidebar"><section className="panel"><h2>{fa ? "جست‌وجوی مرتبط" : "Related search"}</h2><Link className="button button-outline" href={`/${locale}/search?discipline=${item.id}`}>{fa ? "دیدن نتایج" : "View results"}</Link></section></aside></div>
    <section className="section-sm container"><div className="section-head"><h2>{fa ? "فرصت‌ها و نیازهای این رشته" : "Opportunities and needs in this field"}</h2></div>{relatedGrid(related, locale, fa ? "رکوردی برای این رشته ثبت نشده" : "No records for this discipline")}</section>
  </>;
}

export function ProgramDetail({ item, locale }: { item: Program; locale: Locale }) {
  const fa = locale === "fa";
  const children = opportunities.filter((opportunity) => item.childIds?.includes(opportunity.id));
  const previous = opportunities.filter((opportunity) => item.previousRoundIds?.includes(opportunity.id));
  return <>
    <Breadcrumbs locale={locale} items={[{ href: `/${locale}/programs`, label: fa ? "برنامه‌ها" : "Programmes" }, { label: item.name[locale] }]} />
    <PageHeader eyebrow={fa ? "برنامه چندموضوعی" : "Multi-topic programme"} title={item.name[locale]} description={item.intro[locale]} />
    <div className="detail-layout container content-section"><section className="panel"><h2>{fa ? "هدف برنامه" : "Programme objective"}</h2><p>{item.objective?.[locale] || "—"}</p><dl className="meta-list"><div><dt>{fa ? "سال و دور" : "Year and round"}</dt><dd>{item.year} / {item.round || "—"}</dd></div><div><dt>{fa ? "بودجه کل" : "Total budget"}</dt><dd>{item.totalProgramBudget?.toLocaleString(locale === "fa" ? "fa-IR" : "en-US") || (fa ? "اعلام نشده" : "Not stated")} {item.currency || ""}</dd></div><div><dt>{fa ? "حامی" : "Funder"}</dt><dd>{item.funderId}</dd></div></dl></section><aside className="detail-sidebar"><section className="panel"><h2>{fa ? "موضوع‌های برنامه" : "Programme topics"}</h2><p>{children.length} {fa ? "موضوع" : "topics"}</p></section></aside></div>
    <section className="section-sm container"><div className="section-head"><h2>{fa ? "موضوع‌های مستقل" : "Independent topics"}</h2></div><OpportunityGrid items={children} locale={locale} emptyTitle={fa ? "موضوعی ثبت نشده" : "No topics"} />{previous.length > 0 && <><h2>{fa ? "دورهای قبلی" : "Previous rounds"}</h2><OpportunityGrid items={previous} locale={locale} emptyTitle="" /></>}</section>
  </>;
}
