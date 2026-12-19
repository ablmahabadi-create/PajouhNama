import Link from "next/link";
import { countryByCode, label, opportunityPath } from "@/domain/catalog";
import { formatAmount, formatStatus, formatType } from "@/domain/format";
import { formatShortDate } from "@/domain/date";
import type { Locale, Opportunity } from "@/domain/types";
import { CompareButton, SaveButton } from "./opportunity-actions";

export function OpportunityCard({
  item,
  locale,
  showSummary = true,
}: {
  item: Opportunity;
  locale: Locale;
  showSummary?: boolean;
}) {
  const title = locale === "fa" ? item.fa : item.en;
  const href = opportunityPath(item, locale);
  const country = countryByCode.get(item.country);
  const deadline = item.deadlineDate
    ? formatShortDate(item.deadlineDate, locale)
    : locale === "fa"
      ? "مهلت نامشخص"
      : "Deadline unknown";
  return (
    <article className="opportunity-card" data-opportunity-id={item.id}>
      <div className="card-badges">
        <span className={`status-badge status-${item.acceptanceStatus}`}>
          {formatStatus(item.acceptanceStatus, locale)}
        </span>
        <span className="type-badge">{formatType(item.opportunityType, locale)}</span>
        {item.isExtended && <span className="type-badge">{locale === "fa" ? "تمدیدشده" : "Extended"}</span>}
      </div>
      <h3>
        <Link href={href}>{title}</Link>
      </h3>
      {showSummary && <p className="card-summary">{label(item.summary, locale)}</p>}
      <dl className="card-meta">
        <div>
          <dt>{locale === "fa" ? "حامی" : "Sponsor"}</dt>
          <dd>{item.sponsor ? item.sponsor[locale] : item.sponsorId || "—"}</dd>
        </div>
        <div>
          <dt>{locale === "fa" ? "کشور" : "Country"}</dt>
          <dd>{country ? country[locale] : item.country}</dd>
        </div>
        <div>
          <dt>{locale === "fa" ? "رشته" : "Discipline"}</dt>
          <dd>{item.discipline ? item.discipline[locale] : item.primaryDiscipline}</dd>
        </div>
        <div>
          <dt>{locale === "fa" ? "مهلت" : "Deadline"}</dt>
          <dd>{deadline}</dd>
        </div>
        <div>
          <dt>{locale === "fa" ? "حمایت" : "Funding"}</dt>
          <dd>{formatAmount(item, locale)}</dd>
        </div>
      </dl>
      <div className="card-actions">
        <Link className="button button-primary button-small" href={href}>
          {locale === "fa" ? "جزئیات" : "Details"}
        </Link>
        <SaveButton id={item.id} />
        <CompareButton id={item.id} />
      </div>
    </article>
  );
}
