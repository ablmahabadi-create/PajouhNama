import * as React from "react";
import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n";
import { MOCK_DISCIPLINES } from "@/services/mock-data";

export default function DisciplinesPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = React.use(params);
  const t = useTranslations();

  return (
    <section className="disciplines-page">
      <header className="disciplines-header">
        <h1>{t("disciplines.title")}</h1>
      </header>
      <main className="disciplines-main">
        <ul className="disciplines-list">
          {MOCK_DISCIPLINES.map((d) => (
            <li key={d.id} className="discipline-item">
              <span>{d.icon ? <i data-lucide={d.icon} width={20} height={20} /> : ""} {d.name}</span>
              <span>{locale === "fa" ? ` (${d.nameFa || ""})` : ""}</span>
            </li>
          ))}
        </ul>
      </main>
    </section>
  );
}