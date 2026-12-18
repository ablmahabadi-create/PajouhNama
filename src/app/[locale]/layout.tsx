"use client";

import * as React from "react";
import type { Locale } from "@/i18n";
import { useRouter, usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { getLocaleMessages } from "@/i18n/messages";

export default function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = React.use(params);
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations();

  React.useEffect(() => {
    const messages = getLocaleMessages(locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "fa" ? "rtl" : "ltr";
  }, [locale]);

  return (
    <html lang={locale} dir={locale === "fa" ? "rtl" : "ltr"}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        <meta name="theme-color" content="#007c70" />
        <title>{t("app.name")} | {t("app.tagline")}</title>
      </head>
      <body className={locale === "fa" ? "rtl" : "ltr"}>
        <a href="#main-content" className="skip-link">
          {t("common.skipToContent")}
        </a>
        <main id="main-content">{children}</main>
      </body>
    </html>
  );
}