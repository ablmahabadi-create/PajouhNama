import { MOCK_OPPORTUNITIES } from "./mock-data";
import type { Opportunity, FilterState } from "@/domain/models";

export function searchOpportunities(filter: FilterState): {
  items: Opportunity[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
} {
  let items = [...MOCK_OPPORTUNITIES] as Opportunity[];

  // Text search (bilingual: Persian 'تربیت دینی' should match English 'Religious Education')
  if (filter.query) {
    const q = filter.query.toLowerCase();
    items = items.filter(
      (o) =>
        o.title.toLowerCase().includes(q) ||
        o.titleFa?.toLowerCase().includes(q) ||
        o.summary.toLowerCase().includes(q) ||
        o.summaryFa?.toLowerCase().includes(q) ||
        o.discipline.toLowerCase().includes(q) ||
        o.disciplineFa?.toLowerCase().includes(q) ||
        o.organization.toLowerCase().includes(q) ||
        o.country.toLowerCase().includes(q) ||
        o.countryFa?.toLowerCase().includes(q)
    );
  }

  // Filters
  if (filter.discipline?.length) {
    items = items.filter((o) => filter.discipline!.includes(o.discipline));
  }
  if (filter.country?.length) {
    items = items.filter((o) => filter.country!.includes(o.country));
  }
  if (filter.status?.length) {
    items = items.filter((o) => filter.status!.includes(o.status));
  }

  // Sort
  const sortBy = filter.sortBy || "relevance";
  items.sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      case "deadline":
        return (
          new Date(a.deadline || "9999").getTime() -
          new Date(b.deadline || "9999").getTime()
        );
      case "amount":
        return (
          parseFloat(b.amount || "0") - parseFloat(a.amount || "0")
        );
      default:
        return 0;
    }
  });

  // Pagination
  const page = filter.page || 1;
  const limit = filter.limit || 20;
  const total = items.length;
  const totalPages = Math.ceil(total / limit);
  const paginated = items.slice((page - 1) * limit, page * limit);

  return { items: paginated, total, page, limit, totalPages };
}

export function getOpportunityById(id: string): Opportunity | undefined {
  return MOCK_OPPORTUNITIES.find((o) => o.id === id);
}