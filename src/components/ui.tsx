import Link from "next/link";
import type { Locale, Opportunity } from "@/domain/types";
import { OpportunityCard } from "./opportunity-card";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="page-header">
      <div className="container page-header-inner">
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1>{title}</h1>
          {description && <p className="page-description">{description}</p>}
        </div>
        {actions && <div className="page-actions">{actions}</div>}
      </div>
    </header>
  );
}

export function Breadcrumbs({ locale, items }: { locale: Locale; items: Array<{ href?: string; label: string }> }) {
  return (
    <nav className="breadcrumbs container" aria-label={locale === "fa" ? "مسیر صفحه" : "Breadcrumb"}>
      <Link href={`/${locale}`}>{locale === "fa" ? "خانه" : "Home"}</Link>
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`}>
          <span aria-hidden="true"> / </span>
          {item.href ? <Link href={item.href}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="empty-state">
      <span className="empty-icon" aria-hidden="true">⌕</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}

export function OpportunityGrid({
  items,
  locale,
  emptyTitle,
  emptyDescription,
}: {
  items: Opportunity[];
  locale: Locale;
  emptyTitle: string;
  emptyDescription?: string;
}) {
  if (!items.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }
  return (
    <div className="card-grid">
      {items.map((item) => (
        <OpportunityCard key={item.id} item={item} locale={locale} />
      ))}
    </div>
  );
}

export function InfoSections({ sections }: { sections: Array<{ heading: string; body: string; bullets?: string[] }> }) {
  return (
    <div className="info-sections container">
      {sections.map((section) => (
        <section key={section.heading} className="info-section">
          <h2>{section.heading}</h2>
          <p>{section.body}</p>
          {section.bullets && (
            <ul>
              {section.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
