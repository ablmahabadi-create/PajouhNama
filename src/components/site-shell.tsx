"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { basePath, withBasePath } from "@/domain/site";
import type { Locale } from "@/domain/types";
import { useWorkspace } from "./workspace-provider";

const copy = {
  fa: {
    home: "خانه",
    search: "کشف فرصت‌ها",
    needs: "نیازهای پژوهشی",
    organizations: "سازمان‌ها",
    countries: "کشورها",
    disciplines: "رشته‌ها",
    programs: "برنامه‌ها",
    workspace: "فضای کاری من",
    saved: "ذخیره‌شده‌ها",
    planner: "برنامه‌ریز",
    calendar: "تقویم",
    submit: "معرفی فرصت",
    sources: "منابع",
    about: "درباره پژوه‌نما",
    help: "راهنما",
    privacy: "حریم خصوصی",
    demo: "داده‌های آزمایشی",
    demoText: "تمام فرصت‌ها و سازمان‌ها در این نسخه فرضی‌اند.",
    openMenu: "باز کردن منو",
    closeMenu: "بستن منو",
    light: "پوسته روشن",
    dark: "پوسته تیره",
    switch: "English",
    compare: "مقایسه",
    items: "مورد",
  },
  en: {
    home: "Home",
    search: "Discover opportunities",
    needs: "Research needs",
    organizations: "Organizations",
    countries: "Countries",
    disciplines: "Disciplines",
    programs: "Programmes",
    workspace: "My workspace",
    saved: "Saved",
    planner: "Planner",
    calendar: "Calendar",
    submit: "Suggest a call",
    sources: "Sources",
    about: "About PajouhNama",
    help: "Help",
    privacy: "Privacy",
    demo: "Demo data",
    demoText: "All opportunities and organizations in this version are fictional.",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    light: "Light theme",
    dark: "Dark theme",
    switch: "فارسی",
    compare: "Compare",
    items: "items",
  },
} as const;

export function SiteShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const rawPathname = usePathname() || `/${locale}`;
  const base = basePath();
  const pathname = base && rawPathname.startsWith(base) ? rawPathname.slice(base.length) : rawPathname;
  const { theme, setTheme, saved, compare, notifications } = useWorkspace();
  const unread = notifications.filter((notification) => !notification.read).length;
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuButtonRef = React.useRef<HTMLButtonElement>(null);
  const [query, setQuery] = React.useState("");
  const t = copy[locale];
  const otherLocale: Locale = locale === "fa" ? "en" : "fa";
  const pathWithoutLocale = pathname.replace(/^\/(fa|en)/, "") || "/";

  React.useEffect(() => {
    setQuery(window.location.search);
    setMenuOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    // Keep the document language in sync with the active locale after hydration.
    // Static export HTML is rewritten per locale at build time (scripts/build-pages.mjs).
    // Only write when the value differs, so hydration is not disturbed.
    const root = document.documentElement;
    const direction = locale === "fa" ? "rtl" : "ltr";
    if (root.lang !== locale) root.lang = locale;
    if (root.dir !== direction) root.dir = direction;
  }, [locale]);

  React.useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const languageHref = `/${otherLocale}${pathWithoutLocale === "/" ? "" : pathWithoutLocale}${query}`;
  const nav = [
    { href: `/${locale}/search`, label: t.search },
    { href: `/${locale}/needs`, label: t.needs },
    { href: `/${locale}/organizations`, label: t.organizations },
    { href: `/${locale}/countries`, label: t.countries },
    { href: `/${locale}/disciplines`, label: t.disciplines },
    { href: `/${locale}/programs`, label: t.programs },
  ];

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">
        {locale === "fa" ? "پرش به محتوای اصلی" : "Skip to main content"}
      </a>
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" href={`/${locale}`} aria-label="PajouhNama">
            <Image src={withBasePath("/mark.svg")} alt="" width={36} height={36} />
            <span>
              <strong>{locale === "fa" ? "پژوه‌نما" : "PajouhNama"}</strong>
              <small>{locale === "fa" ? "پژوهش بدون مرز" : "Research without borders"}</small>
            </span>
          </Link>
          <nav className="desktop-nav" aria-label={locale === "fa" ? "ناوبری اصلی" : "Main navigation"}>
            {nav.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <Link className="icon-link saved-link" href={`/${locale}/saved`} aria-label={t.saved}>
              <span aria-hidden="true">☆</span>
              <span className="action-label">{t.saved}</span>
              {saved.length > 0 && <span className="count-badge">{saved.length}</span>}
            </Link>
            <button
              type="button"
              className="icon-button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label={theme === "dark" ? t.light : t.dark}
              title={theme === "dark" ? t.light : t.dark}
            >
              {theme === "dark" ? "☀" : "☾"}
            </button>
            <Link className="icon-link saved-link" href={`/${locale}/notifications`} aria-label={locale === "fa" ? "اعلان‌ها" : "Notifications"}>
              <span aria-hidden="true">✉</span>
              <span className="action-label">{locale === "fa" ? "اعلان‌ها" : "Alerts"}</span>
              {unread > 0 && <span className="count-badge">{unread}</span>}
            </Link>
            <Link className="language-link" href={languageHref} lang={otherLocale}>
              {t.switch}
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              className="menu-button"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? t.closeMenu : t.openMenu}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav id="mobile-navigation" className="mobile-nav container" aria-label="Mobile navigation">
            <Link href={`/${locale}`}>{t.home}</Link>
            {nav.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
            <Link href={`/${locale}/workspace`}>{t.workspace}</Link>
            <Link href={`/${locale}/planner`}>{t.planner}</Link>
            <Link href={`/${locale}/calendar`}>{t.calendar}</Link>
            <Link href={`/${locale}/submit`}>{t.submit}</Link>
          </nav>
        )}
      </header>
      <aside className="demo-band" aria-label={locale === "fa" ? "یادآوری داده آزمایشی" : "Demo data notice"}>
        <div className="container">
          <strong>{t.demo}</strong>
          <span>{t.demoText}</span>
        </div>
      </aside>
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <Link className="brand footer-brand" href={`/${locale}`}>
              <Image src={withBasePath("/mark.svg")} alt="" width={32} height={32} />
              <strong>{locale === "fa" ? "پژوه‌نما" : "PajouhNama"}</strong>
            </Link>
            <p>{t.demoText}</p>
          </div>
          <div>
            <h2>{locale === "fa" ? "کاوش" : "Explore"}</h2>
            <Link href={`/${locale}/search`}>{t.search}</Link>
            <Link href={`/${locale}/needs`}>{t.needs}</Link>
            <Link href={`/${locale}/organizations`}>{t.organizations}</Link>
            <Link href={`/${locale}/sources`}>{t.sources}</Link>
          </div>
          <div>
            <h2>{locale === "fa" ? "فضای کاری" : "Workspace"}</h2>
            <Link href={`/${locale}/workspace`}>{t.workspace}</Link>
            <Link href={`/${locale}/saved`}>{t.saved}</Link>
            <Link href={`/${locale}/planner`}>{t.planner}</Link>
            <Link href={`/${locale}/calendar`}>{t.calendar}</Link>
            <Link href={`/${locale}/folders`}>{locale === "fa" ? "پوشه‌ها" : "Folders"}</Link>
            <Link href={`/${locale}/watchlist`}>{locale === "fa" ? "دیده‌بان" : "Watchlist"}</Link>
            <Link href={`/${locale}/saved-searches`}>{locale === "fa" ? "جست‌وجوهای ذخیره‌شده" : "Saved searches"}</Link>
            <Link href={`/${locale}/notifications`}>{locale === "fa" ? "اعلان‌ها" : "Notifications"}</Link>
            <Link href={`/${locale}/history`}>{locale === "fa" ? "بازدیدهای اخیر" : "Recent views"}</Link>
            <Link href={`/${locale}/profile`}>{locale === "fa" ? "پروفایل" : "Profile"}</Link>
            <Link href={`/${locale}/settings`}>{locale === "fa" ? "تنظیمات" : "Settings"}</Link>
          </div>
          <div>
            <h2>{locale === "fa" ? "راهنمای شما" : "Your guide"}</h2>
            <Link href={`/${locale}/about`}>{t.about}</Link>
            <Link href={`/${locale}/help`}>{t.help}</Link>
            <Link href={`/${locale}/privacy`}>{t.privacy}</Link>
            <Link href={`/${locale}/contact`}>{locale === "fa" ? "تماس" : "Contact"}</Link>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} PajouhNama</span>
          <span>{locale === "fa" ? "نسخه نمایشی فرانت‌اند — بدون بک‌اند" : "Frontend demo — no backend"}</span>
        </div>
      </footer>
      {compare.length > 0 && (
        <aside className="compare-bar" aria-live="polite">
          <div className="container compare-bar-inner">
            <span>
              {t.compare}: {compare.length} {t.items}
            </span>
            <Link className="button button-primary button-small" href={`/${locale}/compare?id=${compare.join("&id=")}`}>
              {t.compare}
            </Link>
            <Link className="button button-ghost button-small" href={`/${locale}/compare`}>
              {locale === "fa" ? "مدیریت انتخاب" : "Manage selection"}
            </Link>
          </div>
        </aside>
      )}
    </div>
  );
}
