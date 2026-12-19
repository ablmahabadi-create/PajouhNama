import { describe, expect, it } from "vitest";
import {
  contactSchema,
  errorReportSchema,
  folderSchema,
  isoDateSchema,
  opportunitySuggestionSchema,
  plannerTaskSchema,
  searchFiltersSchema,
} from "@/domain/validation";

describe("boundary schemas", () => {
  it("accepts valid ISO dates and rejects impossible ones", () => {
    expect(isoDateSchema.safeParse("2025-03-21").success).toBe(true);
    expect(isoDateSchema.safeParse("2025-02-30").success).toBe(false);
    expect(isoDateSchema.safeParse("21/03/2025").success).toBe(false);
  });

  it("validates search params with coercion and defaults", () => {
    const parsed = searchFiltersSchema.parse({ page: "2", pageSize: "12", q: "energy" });
    expect(parsed.page).toBe(2);
    expect(parsed.collection).toBe("all");
    expect(searchFiltersSchema.safeParse({ sort: "not-a-sort" }).success).toBe(false);
  });

  it("rejects non-http links and invalid emails in public forms", () => {
    expect(opportunitySuggestionSchema.safeParse({ url: "javascript:alert(1)" }).success).toBe(false);
    expect(opportunitySuggestionSchema.safeParse({ url: "https://example.org/call", email: "bad" }).success).toBe(false);
    expect(opportunitySuggestionSchema.safeParse({ url: "https://example.org/call", email: "a@b.co" }).success).toBe(true);
    expect(contactSchema.safeParse({ email: "a@b.co", message: "" }).success).toBe(false);
    expect(errorReportSchema.safeParse({ url: "https://example.org", type: "link", description: "broken" }).success).toBe(true);
  });

  it("validates planner tasks, folders and trimmed names", () => {
    expect(plannerTaskSchema.safeParse({ opportunityId: "1", title: "Read guide", dueDate: "2025-04-01" }).success).toBe(true);
    expect(plannerTaskSchema.safeParse({ opportunityId: "1", title: "", dueDate: "" }).success).toBe(false);
    expect(folderSchema.safeParse({ name: "  " }).success).toBe(false);
    expect(folderSchema.parse({ name: "  Shortlist  " }).name).toBe("Shortlist");
  });
});
