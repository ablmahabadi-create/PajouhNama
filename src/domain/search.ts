import { opportunities as catalogOpportunities, label } from "./catalog";
import type { Opportunity, SearchFilters, SearchResult } from "./types";
import { searchFiltersSchema } from "./validation";

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function normalizeSearch(value: unknown): string {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[۰-۹]/g, (digit) => String(FA_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(AR_DIGITS.indexOf(digit)))
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/[^\w\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFFa-zA-Z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const SYNONYMS: Array<[string, string]> = [
  ["تربیت دینی", "religious education"],
  ["تربیت اخلاقی", "moral education"],
  ["هوش مصنوعی", "artificial intelligence"],
  ["یادگیری ماشین", "machine learning"],
  ["انرژی تجدیدپذیر", "renewable energy"],
  ["تغییر اقلیم", "climate change"],
  ["علوم تربیتی", "educational sciences"],
  ["رسانه‌های دیجیتال", "digital media"],
  ["سلامت روان", "mental health"],
  ["زیست‌فناوری", "biotechnology"],
];

// Near topics are related but distinct. They are shown only in a separate
// "close topics" block, or included when the user opts into query expansion.
const NEAR_SYNONYMS: Array<[string, string, string, string]> = [
  ["تربیت دینی", "religious education", "تربیت اخلاقی", "moral education"],
  ["هوش مصنوعی", "artificial intelligence", "یادگیری ماشین", "machine learning"],
  ["انرژی تجدیدپذیر", "renewable energy", "تغییر اقلیم", "climate change"],
];

function matchesPhrase(normalizedQuery: string, fa: string, en: string): boolean {
  const faNormalized = normalizeSearch(fa);
  const enNormalized = normalizeSearch(en);
  return (
    Boolean(normalizedQuery) &&
    (normalizedQuery.includes(faNormalized) || normalizedQuery.includes(enNormalized) ||
      faNormalized.includes(normalizedQuery) || enNormalized.includes(normalizedQuery))
  );
}

function nearVariants(query: string): string[] {
  const normalized = normalizeSearch(query);
  const variants = new Set<string>();
  for (const [fa, en, nearFa, nearEn] of NEAR_SYNONYMS) {
    if (matchesPhrase(normalized, fa, en)) {
      variants.add(normalizeSearch(nearFa));
      variants.add(normalizeSearch(nearEn));
    } else if (matchesPhrase(normalized, nearFa, nearEn)) {
      variants.add(normalizeSearch(fa));
      variants.add(normalizeSearch(en));
    }
  }
  return Array.from(variants).filter(Boolean);
}

function exactVariants(query: string): string[] {
  const normalized = normalizeSearch(query);
  const variants = new Set<string>([normalized]);
  for (const [fa, en] of SYNONYMS) {
    if (matchesPhrase(normalized, fa, en)) {
      variants.add(normalizeSearch(fa));
      variants.add(normalizeSearch(en));
    }
  }
  return Array.from(variants).filter(Boolean);
}

function queryVariants(query: string, expand = false): string[] {
  const variants = new Set<string>(exactVariants(query));
  if (expand) {
    for (const variant of nearVariants(query)) variants.add(variant);
  }
  return Array.from(variants).filter(Boolean);
}

function searchableText(item: Opportunity): string {
  return normalizeSearch(
    [
      item.fa,
      item.en,
      label(item.summary, "fa"),
      label(item.summary, "en"),
      label(item.problemStatement, "fa"),
      label(item.problemStatement, "en"),
      label(item.mainObjective, "fa"),
      label(item.mainObjective, "en"),
      label(item.expectedOutputs, "fa"),
      label(item.expectedOutputs, "en"),
      ...(item.keywordsFa || []),
      ...(item.keywordsEn || []),
      item.officialId,
      item.internalId,
      item.sponsor?.fa,
      item.sponsor?.en,
      item.sponsor?.abbr,
      item.discipline?.fa,
      item.discipline?.en,
      ...(item.discipline?.keywordsFa || []),
      ...(item.discipline?.keywordsEn || []),
    ]
      .filter((value): value is string => typeof value === "string")
      .join(" "),
  );
}

function matchesQuery(item: Opportunity, query: string, expand = false): number {
  if (!query) return 1;
  const variants = queryVariants(query, expand);
  const haystack = searchableText(item);
  const matched = variants.some((variant) => haystack.includes(variant));
  if (!matched) return 0;

  const normalizedQuery = normalizeSearch(query);
  const officialId = normalizeSearch(item.officialId);
  const internalId = normalizeSearch(item.internalId);
  const titleFa = normalizeSearch(item.fa);
  const titleEn = normalizeSearch(item.en);
  if (officialId === normalizedQuery || internalId === normalizedQuery) return 100;
  if (titleFa === normalizedQuery || titleEn === normalizedQuery) return 90;
  if (titleFa.includes(normalizedQuery) || titleEn.includes(normalizedQuery)) return 70;
  return 40;
}

function asArray(value: string | string[] | undefined): string[] {
  if (Array.isArray(value)) return value.flatMap((item) => item.split(",")).filter(Boolean);
  return value ? value.split(",").filter(Boolean) : [];
}

function one(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] || "" : value || "";
}

export function parseSearchFilters(
  params: Record<string, string | string[] | undefined>,
): SearchFilters {
  const shape = searchFiltersSchema.shape;
  const hasQuery = Boolean(one(params.q).trim());
  const q = shape.q.safeParse(one(params.q));
  const collection = shape.collection.safeParse(one(params.collection) || "all");
  const sort = shape.sort.safeParse(one(params.sort) || (hasQuery ? "relevance" : "newest"));
  const dueFrom = shape.dueFrom.safeParse(one(params.dueFrom));
  const dueTo = shape.dueTo.safeParse(one(params.dueTo));
  const rawPage = Number(one(params.page));
  const rawPageSize = Number(one(params.pageSize));
  const pageInput = Number.isFinite(rawPage) && rawPage > 0 ? String(Math.floor(rawPage)) : "1";
  const pageSizeInput =
    Number.isFinite(rawPageSize) && rawPageSize > 0 ? String(Math.min(50, Math.floor(rawPageSize))) : "12";
  const page = shape.page.safeParse(pageInput);
  const pageSize = shape.pageSize.safeParse(pageSizeInput);
  return {
    q: (q.success ? q.data : "").slice(0, 250),
    collection: collection.success ? collection.data : "all",
    countries: asArray(params.country).slice(0, 50),
    disciplines: asArray(params.discipline).slice(0, 50),
    types: asArray(params.type).slice(0, 50),
    sort: sort.success ? sort.data : "relevance",
    dueFrom: dueFrom.success ? dueFrom.data : "",
    dueTo: dueTo.success ? dueTo.data : "",
    expand: one(params.expand) === "1" || one(params.expand).toLowerCase() === "true",
    page: page.success && typeof page.data === "number" ? page.data : 1,
    pageSize: pageSize.success && typeof pageSize.data === "number" ? Math.min(50, pageSize.data) : 12,
  };
}

function matchesCollection(item: Opportunity, collection: string): boolean {
  if (!collection || collection === "all") return true;
  if (collection === "needs") return item.recordType === "need";
  if (collection === "archive") return item.recordType === "archive";
  if (collection === "open") {
    // Cancelled and suspended calls are not active results (TEST-26).
    return (
      item.recordType !== "need" &&
      item.recordType !== "archive" &&
      ["open", "rolling", "upcoming"].includes(item.acceptanceStatus)
    );
  }
  if (collection === "closed") {
    return ["closed", "cancelled", "suspended"].includes(item.acceptanceStatus) || item.collection === "closed";
  }
  return item.collection === collection || item.acceptanceStatus === collection;
}

function matchesCountry(item: Opportunity, countries: string[]): boolean {
  if (!countries.length) return true;
  const geography = new Set([
    item.country,
    ...(item.hostCountries || []),
    ...(item.eligibleProjectCountries || []),
    ...(item.eligibleApplicantCountries || []),
  ]);
  return countries.some((country) => geography.has(country.toLowerCase()));
}

function matchesDiscipline(item: Opportunity, disciplines: string[]): boolean {
  if (!disciplines.length) return true;
  const fields = new Set([
    item.primaryDiscipline,
    ...(item.secondaryDisciplines || []),
    ...(item.subDisciplines || []),
  ]);
  return disciplines.some((discipline) => fields.has(discipline));
}

function matchesType(item: Opportunity, types: string[]): boolean {
  return !types.length || types.includes(item.opportunityType);
}

function matchesDeadline(item: Opportunity, filters: SearchFilters): boolean {
  if (!filters.dueFrom && !filters.dueTo) return true;
  // A reversed range is shown as an error and is never applied silently.
  if (filters.dueFrom && filters.dueTo && filters.dueFrom > filters.dueTo) return true;
  if (!item.deadlineDate) return false;
  if (filters.dueFrom && item.deadlineDate < filters.dueFrom) return false;
  if (filters.dueTo && item.deadlineDate > filters.dueTo) return false;
  return true;
}

function compareText(a: string, b: string): number {
  return a.localeCompare(b, "en", { sensitivity: "base" }) || a.localeCompare(b);
}

function sortItems(items: Opportunity[], filters: SearchFilters): Opportunity[] {
  const sorted = [...items];
  const query = filters.q ? normalizeSearch(filters.q) : "";
  sorted.sort((a, b) => {
    let difference = 0;
    switch (filters.sort) {
      case "deadline": {
        const aDate = a.deadlineDate || "9999-12-31";
        const bDate = b.deadlineDate || "9999-12-31";
        difference = aDate.localeCompare(bDate);
        break;
      }
      case "newest": {
        const aDate = a.publicationDate || a.lastUpdatedAt || "0000-00-00";
        const bDate = b.publicationDate || b.lastUpdatedAt || "0000-00-00";
        difference = bDate.localeCompare(aDate);
        break;
      }
      case "alpha":
        difference = compareText(a.en, b.en);
        break;
      case "amountDesc":
      case "amountAsc": {
        const currencies = new Set(sorted.map((item) => item.currency || "unknown"));
        if (currencies.size <= 1) {
          const aAmount = a.fixedAmount ?? a.minAmount ?? a.maxAmount ?? -1;
          const bAmount = b.fixedAmount ?? b.minAmount ?? b.maxAmount ?? -1;
          difference = filters.sort === "amountDesc" ? bAmount - aAmount : aAmount - bAmount;
        }
        break;
      }
      case "relevance":
      default:
        difference =
          matchesQuery(b, query, filters.expand) - matchesQuery(a, query, filters.expand);
        break;
    }
    return difference || compareText(a.id, b.id);
  });
  return sorted;
}

export function searchCatalog(
  filters: SearchFilters,
  records: Opportunity[] = catalogOpportunities,
): SearchResult {
  const filtered = records.filter((item) => {
    if (!matchesCollection(item, filters.collection)) return false;
    if (!matchesCountry(item, filters.countries)) return false;
    if (!matchesDiscipline(item, filters.disciplines)) return false;
    if (!matchesType(item, filters.types)) return false;
    if (!matchesDeadline(item, filters)) return false;
    return matchesQuery(item, filters.q, filters.expand) > 0;
  });
  const sorted = sortItems(filtered, filters);
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / filters.pageSize));
  const page = Math.min(filters.page, totalPages);
  const start = (page - 1) * filters.pageSize;
  return {
    items: sorted.slice(start, start + filters.pageSize),
    total,
    page,
    totalPages,
    pageSize: filters.pageSize,
  };
}

/**
 * Records that match only a near (related) topic. They are kept out of the
 * main result list unless the user enables query expansion.
 */
export function nearMatches(
  filters: SearchFilters,
  records: Opportunity[] = catalogOpportunities,
): Opportunity[] {
  if (!filters.q) return [];
  const near = nearVariants(filters.q);
  if (!near.length) return [];
  const exact = searchCatalog(
    { ...filters, expand: false, page: 1, pageSize: Math.max(records.length, 1) },
    records,
  );
  const exactIds = new Set(exact.items.map((item) => item.id));
  const found: Opportunity[] = [];
  for (const item of records) {
    if (exactIds.has(item.id)) continue;
    if (!matchesCollection(item, filters.collection)) continue;
    if (!matchesCountry(item, filters.countries)) continue;
    if (!matchesDiscipline(item, filters.disciplines)) continue;
    if (!matchesType(item, filters.types)) continue;
    if (!matchesDeadline(item, filters)) continue;
    const haystack = searchableText(item);
    if (near.some((variant) => haystack.includes(variant))) found.push(item);
  }
  return found.slice(0, 6);
}

export function searchSuggestions(query: string, limit = 5): string[] {
  const normalized = normalizeSearch(query);
  if (!normalized) return [];
  const suggestions = new Set<string>();
  for (const [fa, en] of SYNONYMS) {
    if (normalizeSearch(fa).includes(normalized) || normalizeSearch(en).includes(normalized)) {
      suggestions.add(fa);
      suggestions.add(en);
    }
  }
  for (const variant of nearVariants(query)) suggestions.add(variant);
  return Array.from(suggestions).slice(0, limit);
}
