import * as React from "react";
import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n";

export default function HomePage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = React.use(params);
  const t = useTranslations();

  return (
    <section className="home">
      <header className="home-hero">
        <h1>{t("app.name")}</h1>
        <p>{t("app.tagline")}</p>
        <form className="hero-search" action={`/${locale}/search`} method="GET">
          <label htmlFor="q">{t("common.search")}</label>
          <input id="q" name="q" type="search" placeholder="جست‌وجوی فرصت..." />
          <button type="submit">{t("common.search")}</button>
        </form>
      </header>
    </section>
  );
}