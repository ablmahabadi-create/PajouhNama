import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { SiteShell } from "@/components/site-shell";
import { WorkspaceProvider } from "@/components/workspace-provider";
import { demoRobots } from "@/domain/site";
import { isLocale, locales } from "@/i18n";
import { getLocaleMessages } from "@/i18n/messages";

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocaleLayoutProps): Promise<Metadata> {
  const { locale } = await params;
  const lang = isLocale(locale) ? locale : "fa";
  return {
    title: lang === "fa" ? "پژوه‌نما | کشف فرصت‌های پژوهشی" : "PajouhNama | Research opportunities",
    description:
      lang === "fa"
        ? "جست‌وجو، مقایسه و پیگیری فرصت‌های پژوهشی؛ نسخه نمایشی با داده‌های فرضی."
        : "Search, compare and track research opportunities; demo with fictional data.",
    robots: demoRobots(),
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <NextIntlClientProvider locale={locale} messages={getLocaleMessages(locale)} timeZone="UTC">
      <WorkspaceProvider locale={locale}>
        <SiteShell locale={locale}>{children}</SiteShell>
      </WorkspaceProvider>
    </NextIntlClientProvider>
  );
}
