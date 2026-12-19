import type { Metadata } from "next";
import { localizedMetadata } from "@/domain/site";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OpportunityGrid } from "@/components/ui";
import { countries, datasetStats, disciplines } from "@/domain/catalog";
import { parseSearchFilters, searchCatalog } from "@/domain/search";
import { withBasePath } from "@/domain/site";
import { isLocale } from "@/i18n";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const fa = locale === "fa";
  const latest = searchCatalog(parseSearchFilters({ collection: "open", sort: "newest", pageSize: "4" })).items;
  const deadlines = searchCatalog(parseSearchFilters({ collection: "open", sort: "deadline", pageSize: "4" })).items;
  const topDisciplines = disciplines.filter((item) => !item.parent).slice(0, 6);
  const query = (value: string) => `?${new URLSearchParams({ q: value }).toString()}`;
  const goals = fa
    ? [
        ["اجرای پروژه سفارشی", "custom_project"],
        ["حمایت از پایان‌نامه", "master_thesis"],
        ["فرصت پسادکتری", "postdoc"],
        ["پژوهش مشترک بین‌المللی", "grant"],
      ]
    : [
        ["Custom research project", "custom_project"],
        ["Thesis support", "master_thesis"],
        ["Postdoc positions", "postdoc"],
        ["International collaboration", "grant"],
      ];

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="hero-eyebrow">{fa ? "فرصت‌های پژوهشی ایران و جهان" : "Research opportunities in Iran and worldwide"}</p>
            <h1>
              {fa ? "برای پژوهش خود " : "Find funding and projects "}
              <em>{fa ? "حمایت یا پروژه پیدا کنید." : "for your research."}</em>
            </h1>
            <p>
              {fa
                ? "فرصت‌های پژوهشی را جست‌وجو کنید، شرایط را مقایسه کنید و برای اقدام در مرجع رسمی تصمیم بگیرید."
                : "Search research opportunities, compare conditions, and decide how to apply through the official source."}
            </p>
            <form className="hero-search" action={withBasePath(`/${locale}/search`)} method="get" role="search">
              <input name="q" type="search" aria-label={fa ? "جست‌وجوی فرصت" : "Search opportunities"} placeholder={fa ? "موضوع، عنوان طرح، حامی یا شناسه فراخوان" : "Topic, title, sponsor or call ID"} />
              <select name="collection" aria-label={fa ? "نوع مجموعه" : "Collection"}>
                <option value="open">{fa ? "فرصت‌های باز" : "Open opportunities"}</option>
                <option value="needs">{fa ? "نیازهای پژوهشی" : "Research needs"}</option>
                <option value="all">{fa ? "همه موارد" : "All records"}</option>
              </select>
              <button className="button button-primary" type="submit">{fa ? "جست‌وجو" : "Search"}</button>
            </form>
            <div className="hero-tags">
              {(fa ? ["هوش مصنوعی", "پسادکتری", "انرژی", "تربیت دینی"] : ["artificial intelligence", "postdoc", "energy", "religious education"]).map((term) => (
                <Link key={term} href={`/${locale}/search${query(term)}`}>{term}</Link>
              ))}
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <Image src={withBasePath("/assets/earth.webp")} alt="" width={390} height={390} />
          </div>
        </div>
      </section>

      <section className="section-sm">
        <div className="container workspace-grid" aria-label={fa ? "آمار داده نمونه" : "Demo dataset statistics"}>
          <div className="stat-card"><strong>{datasetStats.opportunities}</strong><span>{fa ? "فرصت پژوهشی" : "Opportunities"}</span></div>
          <div className="stat-card"><strong>{datasetStats.needs}</strong><span>{fa ? "نیاز پژوهشی" : "Research needs"}</span></div>
          <div className="stat-card"><strong>{datasetStats.countries}</strong><span>{fa ? "کشور دارای داده" : "Countries with data"}</span></div>
          <div className="stat-card"><strong>{datasetStats.organizations}</strong><span>{fa ? "سازمان فرضی" : "Fictional organizations"}</span></div>
        </div>
      </section>

      <section className="section-sm">
        <div className="container">
          <div className="section-head">
            <div><p className="eyebrow">{fa ? "انتخاب سریع هدف" : "Choose a goal"}</p><h2>{fa ? "از کجا شروع می‌کنید؟" : "Where do you want to start?"}</h2></div>
          </div>
          <div className="catalog-list">
            {goals.map(([title, type]) => (
              <Link className="catalog-card" key={type} href={`/${locale}/search?${new URLSearchParams({ type }).toString()}`}>
                <h3>{title}</h3>
                <p>{fa ? "فرصت‌های مرتبط را بر اساس هدف شما فیلتر کنید." : "Filter relevant opportunities for your goal."}</p>
                <span className="card-link">{fa ? "مشاهده فرصت‌ها ←" : "View opportunities →"}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-sm">
        <div className="container">
          <div className="section-head"><div><h2>{fa ? "تازه‌ترین فرصت‌ها" : "Latest opportunities"}</h2><p>{fa ? "از داده نمونه فعلی" : "From the current demo dataset"}</p></div><Link href={`/${locale}/opportunities`}>{fa ? "مشاهده همه" : "View all"}</Link></div>
          <OpportunityGrid items={latest} locale={locale} emptyTitle={fa ? "عملیاتی نیست" : "No opportunities"} />
        </div>
      </section>

      <section className="section-sm">
        <div className="container">
          <div className="section-head"><div><h2>{fa ? "نزدیک‌ترین مهلت‌ها" : "Upcoming deadlines"}</h2></div><Link href={`/${locale}/search?sort=deadline`}>{fa ? "مرتب‌سازی بر اساس مهلت" : "Sort by deadline"}</Link></div>
          <OpportunityGrid items={deadlines} locale={locale} emptyTitle={fa ? "مهلتی ثبت نشده" : "No deadlines"} />
        </div>
      </section>

      <section className="section-sm">
        <div className="container">
          <div className="section-head"><div><h2>{fa ? "کاوش بر اساس رشته" : "Explore by discipline"}</h2></div><Link href={`/${locale}/disciplines`}>{fa ? "همه رشته‌ها" : "All disciplines"}</Link></div>
          <div className="catalog-list">
            {topDisciplines.map((item) => (
              <Link className="catalog-card" key={item.id} href={`/${locale}/discipline/${item.id}`}>
                <h3>{item[locale]}</h3><p>{item.desc ? item.desc[locale] : item.id}</p><span className="card-link">{fa ? "مشاهده زیررشته‌ها و فرصت‌ها" : "Explore fields and opportunities"}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-sm">
        <div className="container">
          <div className="section-head"><div><h2>{fa ? "کاوش بر اساس کشور" : "Explore by country"}</h2></div><Link href={`/${locale}/countries`}>{fa ? "همه کشورها" : "All countries"}</Link></div>
          <div className="catalog-list">
            {countries.slice(0, 6).map((item) => (
              <Link className="catalog-card" key={item.code} href={`/${locale}/country/${item.code}`}>
                <span className="flag-code">{item.flag || item.code}</span><h3>{item[locale]}</h3><p>{item.region[locale]}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container info-sections">
          <div className="info-section"><h2>{fa ? "پژوه‌نما چگونه کار می‌کند؟" : "How PajouhNama works"}</h2><p>{fa ? "جست‌وجو کنید ← شرایط و مدارک را بررسی کنید ← فرصت‌ها را مقایسه و ذخیره کنید ← در مرجع رسمی اقدام کنید." : "Search, review conditions and documents, compare and save opportunities, then apply through the official source."}</p></div>
          <div className="info-section"><h2>{fa ? "شفافیت داده نمونه" : "Demo data transparency"}</h2><p>{fa ? "آمار این صفحه از همان ۹۱ رکورد نمونه محاسبه شده است. هیچ اتصال زنده‌ای به منابع خارجی وجود ندارد و سازمان‌ها فرضی‌اند." : "Statistics on this page are calculated from the 91 sample records. There is no live source connection, and all organizations are fictional."}</p></div>
        </div>
      </section>
    </>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/", locale === "fa" ? "کشف فرصت‌های پژوهشی" : "Research opportunities discovery", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}
