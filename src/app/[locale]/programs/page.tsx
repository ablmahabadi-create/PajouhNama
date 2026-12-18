import * as React from "react";
import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n";
import { MOCK_ORGANIZATIONS } from "@/services/mock-data";

export default function ProgramsPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = React.use(params);
  const t = useTranslations();

  return (
    <section className="programs-page">
      <header className="programs-header">
        <h1>{t("programs.title")}</h1>
      </header>
      <main className="programs-main">
        <ul className="programs-list">
          {MOCK_ORGANIZATIONS.map((org) => (
            <li key={org.id} className="program-item">
              <h3>{org.name}{locale === "fa" ? ` (${org.nameFa || ""})` : ""}</h3>
              <p>{org.description || ""}</p>
              <span>{t("common.country")}: {org.country}</span>
            </li>
          ))}
        </ul>
      </main>
    </section>
  );
}