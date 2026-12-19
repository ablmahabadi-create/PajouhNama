import Link from "next/link";
import { organizationPath } from "@/domain/catalog";
import type { Country, Discipline, Locale, Organization, Program } from "@/domain/types";

export function OrganizationCard({ item, locale }: { item: Organization; locale: Locale }) {
  const fa = locale === "fa";
  return (
    <article className="catalog-card">
      <span className="flag-code">{item.abbr || item.id.slice(0, 2).toUpperCase()}</span>
      <h2><Link href={organizationPath(item, locale)}>{item[locale]}</Link></h2>
      <p>{item.desc[locale]}</p>
      <p>{fa ? "نوع" : "Type"}: {item.type || "—"} · {fa ? "کشور" : "Country"}: {item.country}</p>
      <Link className="card-link" href={organizationPath(item, locale)}>{fa ? "صفحه سازمان" : "Organization page"}</Link>
    </article>
  );
}

export function CountryCard({ item, locale }: { item: Country; locale: Locale }) {
  const fa = locale === "fa";
  return (
    <article className="catalog-card">
      <span className="flag-code">{item.flag || item.code}</span>
      <h2><Link href={`/${locale}/country/${item.code}`}>{item[locale]}</Link></h2>
      <p>{item.region[locale]} · {item.continent[locale]}</p>
      <Link className="card-link" href={`/${locale}/country/${item.code}`}>{fa ? "فرصت‌ها و سازمان‌ها" : "Opportunities and organizations"}</Link>
    </article>
  );
}

export function DisciplineCard({ item, locale }: { item: Discipline; locale: Locale }) {
  const fa = locale === "fa";
  return (
    <article className="catalog-card">
      <h2><Link href={`/${locale}/discipline/${item.id}`}>{item[locale]}</Link></h2>
      <p>{item.desc?.[locale] || (fa ? "زیررشته‌های این حوزه را ببینید." : "Explore the fields in this discipline.")}</p>
      <Link className="card-link" href={`/${locale}/discipline/${item.id}`}>{fa ? "زیررشته‌ها و فرصت‌ها" : "Fields and opportunities"}</Link>
    </article>
  );
}

export function ProgramCard({ item, locale }: { item: Program; locale: Locale }) {
  const fa = locale === "fa";
  const budget = item.totalProgramBudget != null
    ? `${item.totalProgramBudget.toLocaleString(locale === "fa" ? "fa-IR" : "en-US")} ${item.currency || ""}`
    : fa ? "بودجه نامشخص" : "Budget unknown";
  return (
    <article className="catalog-card">
      <h2><Link href={`/${locale}/programs/${item.id}`}>{item.name[locale]}</Link></h2>
      <p>{item.intro[locale]}</p>
      <p>{fa ? "بودجه کل" : "Total budget"}: {budget}</p>
      <Link className="card-link" href={`/${locale}/programs/${item.id}`}>{fa ? "موضوع‌ها و دورها" : "Topics and rounds"}</Link>
    </article>
  );
}
