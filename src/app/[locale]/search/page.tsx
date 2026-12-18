import * as React from "react";
import { useSearchParams, usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n";
import { searchOpportunities } from "@/services/search-service";
import type { FilterState } from "@/domain/models";

export default function SearchPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = React.use(params);
  const searchParams = useSearchParams();
  const router = useRouter();
  const t = useTranslations();

  const [query, setQuery] = React.useState(searchParams.get("q") || "");
  const [results, setResults] = React.useState<any[]>([]);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setTotal(0);
      return;
    }
    setLoading(true);
    const filter: FilterState = {
      query,
      page: 1,
      limit: 20,
    };
    const { items, total } = searchOpportunities(filter);
    setResults(items);
    setTotal(total);
    setLoading(false);
  }, [query]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (query.trim()) {
      params.set("q", query);
    } else {
      params.delete("q");
    }
    router.push(`${usePathname()}?${params.toString()}`);
  };

  return (
    <section className="search-page">
      <header className="search-header">
        <h1>{t("common.search")}</h1>
        <form onSubmit={handleSearch} className="search-form">
          <input
            name="q"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجو در فرصت‌ها..."
          />
          <button type="submit">{t("common.search")}</button>
        </form>
      </header>
      {loading ? (
        <p>در حال جست‌وجو...</p>
      ) : total === 0 && query.trim() ? (
        <p>نتیجه‌ای پیدا نشد.</p>
      ) : (
        <ul className="results-list">
          {results.map((r) => (
            <li key={r.id} className="result-item">
              <h3>{r.title}</h3>
              <p>{r.summary}</p>
              <span>{r.organization}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}