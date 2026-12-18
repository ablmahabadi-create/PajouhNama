import * as React from "react";
import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n";
import { MOCK_COUNTRIES } from "@/services/mock-data";

export default function CountriesPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = React.use(params);
  const t = useTranslations();

  return (
    <section className="countries-page">
      <header className="countries-header">
        <h1>{t("countries.title")}</h1>
      </header>
      <main className="countries-main">
        <ul className="countries-list">
          {MOCK_COUNTRIES.map((c) => (
            <li key={c.code} className="country-item">
              <span>{c.flag} {c.name}</span>
              <span>{locale === "fa" ? ` (${c.nameFa || ""})` : ""}</span>
            </li>
          ))}
        </ul>
      </main>
    </section>
  );
}