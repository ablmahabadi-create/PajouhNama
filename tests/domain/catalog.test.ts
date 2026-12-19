import { describe, expect, it } from "vitest";
import {
  countries,
  datasetStats,
  disciplines,
  getCountry,
  getDiscipline,
  getOpportunity,
  getOrganization,
  getProgram,
  opportunities,
  organizationPath,
  organizations,
  opportunityPath,
  programs,
  relatedOpportunities,
} from "@/domain/catalog";

describe("demo dataset", () => {
  it("loads the expected record mix", () => {
    expect(datasetStats.totalRecords).toBe(91);
    expect(datasetStats.opportunities).toBe(77);
    expect(datasetStats.needs).toBe(8);
    expect(datasetStats.archive).toBe(6);
  });

  it("has unique IDs and stable detail paths", () => {
    const ids = opportunities.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of opportunities) {
      expect(getOpportunity(item.id)?.id).toBe(item.id);
      const path = opportunityPath(item, "fa");
      expect(path).toMatch(/^\/fa\/(opportunities|need)\/[^/]+\/[^/]+$/);
    }
  });

  it("keeps needs and archive records distinguishable", () => {
    expect(opportunities.some((item) => item.recordType === "need")).toBe(true);
    expect(opportunities.some((item) => item.recordType === "archive")).toBe(true);
  });
});

describe("catalog lookups", () => {
  it("resolves organizations, countries, disciplines and programs", () => {
    expect(organizations.length).toBeGreaterThan(0);
    expect(countries.length).toBeGreaterThan(0);
    expect(disciplines.length).toBeGreaterThan(0);
    expect(programs.length).toBeGreaterThan(0);
    expect(getOrganization(organizations[0].id)?.id).toBe(organizations[0].id);
    expect(getCountry(countries[0].code)?.code).toBe(countries[0].code);
    expect(getDiscipline(disciplines[0].id)?.id).toBe(disciplines[0].id);
    expect(getProgram(programs[0].id)?.id).toBe(programs[0].id);
    expect(organizationPath(organizations[0], "en")).toMatch(/^\/en\/organization\//);
  });

  it("returns related opportunities without the current record", () => {
    const item = opportunities[0];
    const related = relatedOpportunities(item);
    expect(related.every((candidate) => candidate.id !== item.id)).toBe(true);
    expect(related.length).toBeLessThanOrEqual(3);
  });
});
