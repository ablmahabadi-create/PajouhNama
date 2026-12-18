import * as React from "react";
import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n";

export default function NeedsPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = React.use(params);
  const t = useTranslations();

  return (
    <section className="needs-page">
      <header className="needs-header">
        <h1>{t("needs.title")}</h1>
        <p>{t("needs.description")}</p>
      </header>
      <main className="needs-main">
        <ul className="needs-list">
          <li>
            <h3>{t("needs.researchGrant")}</h3>
            <p>{t("needs.researchGrantDesc")}</p>
          </li>
          <li>
            <h3>{t("needs.fellowship")}</h3>
            <p>{t("needs.fellowshipDesc")}</p>
          </li>
          <li>
            <h3>{t("needs.conference")}</h3>
            <p>{t("needs.conferenceDesc")}</p>
          </li>
          <li>
            <h3>{t("needs.publicationGrant")}</h3>
            <p>{t("needs.publicationGrantDesc")}</p>
          </li>
        </ul>
      </main>
    </section>
  );
}