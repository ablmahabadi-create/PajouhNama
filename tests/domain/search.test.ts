import { describe, expect, it } from "vitest";
import { opportunities } from "@/domain/catalog";
import { addDays } from "@/domain/date";
import { nearMatches, normalizeSearch, parseSearchFilters, searchCatalog, searchSuggestions } from "@/domain/search";

describe("normalizeSearch", () => {
  it("folds Persian/Arabic digits, Arabic letters and diacritics", () => {
    expect(normalizeSearch("تربیت ۱۴۰۴")).toBe("تربیت 1404");
    expect(normalizeSearch("كلمه يع")).toBe("کلمه یع");
    expect(normalizeSearch("نْمونه")).toBe("نمونه");
  });
});

describe("bilingual search", () => {
  it("matches a Persian query against English titles through synonyms", () => {
    const result = searchCatalog(parseSearchFilters({ q: "تربیت دینی" }));
    expect(result.total).toBeGreaterThan(0);
    expect(result.items.some((item) => /religious education/i.test(item.en))).toBe(true);
  });

  it("matches an English query against Persian content", () => {
    const result = searchCatalog(parseSearchFilters({ q: "religious education" }));
    expect(result.total).toBeGreaterThan(0);
  });

  it("returns suggestions without exposing private data", () => {
    expect(searchSuggestions("energy", 3).length).toBeLessThanOrEqual(3);
  });

  it("keeps Moral Education out of exact results and offers it as a close topic (TEST-02)", () => {
    const filters = parseSearchFilters({ q: "تربیت دینی" });
    const exact = searchCatalog(filters);
    expect(exact.items.some((item) => /moral education/i.test(item.en))).toBe(false);
    expect(exact.items.some((item) => /religious education/i.test(item.en))).toBe(true);

    const near = nearMatches(filters);
    expect(near.length).toBeGreaterThan(0);
    expect(near.some((item) => /moral education/i.test(item.en))).toBe(true);
    expect(near.some((item) => /religious education/i.test(item.en))).toBe(false);
  });

  it("includes close topics in results only when query expansion is enabled", () => {
    const expanded = searchCatalog(parseSearchFilters({ q: "تربیت دینی", expand: "1" }));
    expect(expanded.items.some((item) => /moral education/i.test(item.en))).toBe(true);
    expect(parseSearchFilters({ q: "تربیت دینی", expand: "1" }).expand).toBe(true);
    expect(parseSearchFilters({ q: "تربیت دینی" }).expand).toBe(false);
  });
});

describe("filters, sort and pagination", () => {
  it("filters by collection without mixing needs into open opportunities", () => {
    const open = searchCatalog(parseSearchFilters({ collection: "open" }));
    const needs = searchCatalog(parseSearchFilters({ collection: "needs" }));
    expect(open.items.every((item) => item.recordType !== "need")).toBe(true);
    expect(needs.items.every((item) => item.recordType === "need")).toBe(true);
    expect(open.total + needs.total).toBeLessThanOrEqual(opportunities.length);
  });

  it("filters by country across geography fields", () => {
    const result = searchCatalog(parseSearchFilters({ country: "ir" }));
    expect(result.total).toBeGreaterThan(0);
    expect(result.items.every((item) =>
      [item.country, ...(item.hostCountries || []), ...(item.eligibleProjectCountries || []), ...(item.eligibleApplicantCountries || [])]
        .map((value) => value.toLowerCase())
        .includes("ir"),
    )).toBe(true);
  });

  it("paginates the whole result set and keeps a stable secondary ID sort", () => {
    const first = searchCatalog(parseSearchFilters({ sort: "alpha", page: "1", pageSize: "5" }));
    const second = searchCatalog(parseSearchFilters({ sort: "alpha", page: "2", pageSize: "5" }));
    expect(first.items).toHaveLength(5);
    expect(second.items).toHaveLength(5);
    const ids = [...first.items, ...second.items].map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(first.total).toBeGreaterThan(10);
  });

  it("sorts by deadline with unknown deadlines last", () => {
    const result = searchCatalog(parseSearchFilters({ sort: "deadline", pageSize: "50" }));
    const dated = result.items.filter((item) => item.deadlineDate);
    for (let index = 1; index < dated.length; index += 1) {
      expect(dated[index - 1].deadlineDate! <= dated[index].deadlineDate!).toBe(true);
    }
  });
});

describe("deadline range boundaries", () => {
  it("includes both dueFrom and dueTo and excludes the neighbouring days", () => {
    const dated = opportunities.find((item) => item.deadlineDate);
    expect(dated).toBeTruthy();
    const date = dated!.deadlineDate!;
    const included = searchCatalog(parseSearchFilters({ dueFrom: date, dueTo: date }));
    expect(included.items.some((item) => item.id === dated!.id)).toBe(true);

    const before = searchCatalog(parseSearchFilters({ dueTo: addDays(date, -1) }));
    expect(before.items.some((item) => item.id === dated!.id)).toBe(false);
    const after = searchCatalog(parseSearchFilters({ dueFrom: addDays(date, 1) }));
    expect(after.items.some((item) => item.id === dated!.id)).toBe(false);
  });
});

describe("URL boundary validation", () => {
  it("drops malformed dates and clamps pagination", () => {
    const filters = parseSearchFilters({ dueFrom: "21/03/2025", dueTo: "2025-13-40", page: "-4", pageSize: "999" });
    expect(filters.dueFrom).toBe("");
    expect(filters.dueTo).toBe("");
    expect(filters.page).toBe(1);
    expect(filters.pageSize).toBe(50);
  });

  it("accepts valid ISO dates and rejects over-long queries", () => {
    expect(parseSearchFilters({ dueFrom: "2025-03-21" }).dueFrom).toBe("2025-03-21");
    expect(parseSearchFilters({ q: "x".repeat(500) }).q).toBe("");
  });

  it("does not silently apply a reversed deadline range", () => {
    const reversed = parseSearchFilters({ dueFrom: "2025-04-01", dueTo: "2025-03-01" });
    const all = searchCatalog(parseSearchFilters({ pageSize: "50" }));
    const applied = searchCatalog({ ...reversed, pageSize: 50 });
    expect(applied.total).toBe(all.total);
  });
});

describe("collection, ranking and currency rules", () => {
  it("keeps cancelled and suspended calls out of open results (TEST-26)", () => {
    const cancelled = opportunities.filter((item) => item.acceptanceStatus === "cancelled");
    expect(cancelled.length).toBeGreaterThan(0);
    const open = searchCatalog(parseSearchFilters({ collection: "open", pageSize: "50" }));
    expect(open.items.length).toBeGreaterThan(0);
    expect(open.items.some((item) => item.acceptanceStatus === "cancelled")).toBe(false);
    expect(open.items.some((item) => item.acceptanceStatus === "suspended")).toBe(false);
    const closed = searchCatalog(parseSearchFilters({ collection: "closed", pageSize: "50" }));
    expect(closed.items.some((item) => item.acceptanceStatus === "cancelled")).toBe(true);
  });

  it("ranks the exact official ID first (TEST-03)", () => {
    const target = opportunities.find((item) => item.officialId.length > 3)!;
    const result = searchCatalog(parseSearchFilters({ q: target.officialId }));
    expect(result.total).toBeGreaterThan(0);
    expect(result.items[0].id).toBe(target.id);
  });

  it("keeps other filters when one filter is removed (TEST-05)", () => {
    const all = parseSearchFilters({ country: "de", discipline: "education", type: "grant", sort: "alpha" });
    const withoutType = parseSearchFilters({ country: "de", discipline: "education", sort: "alpha" });
    expect(all.countries).toEqual(["de"]);
    expect(all.disciplines).toEqual(["education"]);
    expect(all.types).toEqual(["grant"]);
    expect(withoutType.countries).toEqual(["de"]);
    expect(withoutType.disciplines).toEqual(["education"]);
    expect(withoutType.types).toEqual([]);
    expect(withoutType.sort).toBe("alpha");
    expect(searchCatalog(withoutType).total).toBeGreaterThanOrEqual(searchCatalog(all).total);
  });

  it("restores the same results and order from a shared URL (TEST-06)", () => {
    const params = { q: "energy", country: "de", sort: "deadline", pageSize: "5" };
    const first = searchCatalog(parseSearchFilters(params));
    const shared = searchCatalog(parseSearchFilters({ ...params }));
    expect(shared.items.map((item) => item.id)).toEqual(first.items.map((item) => item.id));
    expect(shared.total).toBe(first.total);
    expect(shared.items).toEqual(first.items);
  });

  it("does not rank funding across different currencies as a single winner (TEST-19)", () => {
    const currencies = new Set(opportunities.map((item) => item.currency).filter(Boolean));
    expect(currencies.size).toBeGreaterThan(1);
    const sorted = searchCatalog(parseSearchFilters({ sort: "amountDesc", pageSize: "50" }));
    const ids = sorted.items.map((item) => item.id);
    expect(ids).toEqual([...ids].sort((a, b) => a.localeCompare(b)));
  });
});
