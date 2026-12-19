import { describe, expect, it } from "vitest";
import { opportunities } from "@/domain/catalog";
import { formatAmount } from "@/domain/format";
import type { Opportunity } from "@/domain/types";

function sample(overrides: Partial<Opportunity>): Opportunity {
  const base = opportunities[0];
  return {
    ...base,
    fixedAmount: null,
    minAmount: null,
    maxAmount: null,
    totalProgramBudget: null,
    annualBudget: null,
    multiYearBudget: null,
    currency: null,
    amountStatus: "stated",
    ...overrides,
  };
}

describe("money formatting (TEST-18, TEST-19, TEST-33)", () => {
  it("keeps rial and toman as separate currency labels", () => {
    const rial = formatAmount(sample({ currency: "IRR", fixedAmount: 1000000 }), "en");
    const toman = formatAmount(sample({ currency: "IRT", fixedAmount: 1000000 }), "en");
    expect(rial).toContain("IRR");
    expect(toman).toContain("IRT");
    expect(rial).not.toBe(toman);
    expect(formatAmount(sample({ currency: "IRR", fixedAmount: 1000000 }), "fa")).toContain("ریال");
    expect(formatAmount(sample({ currency: "IRT", fixedAmount: 1000000 }), "fa")).toContain("تومان");
  });

  it("shows not-stated for unknown amounts instead of zero", () => {
    const unknown = formatAmount(sample({ amountStatus: "unknown" }), "en");
    expect(unknown).toBe("Not stated");
    expect(unknown).not.toContain("0");
    expect(formatAmount(sample({ amountStatus: "unknown", fixedAmount: 0 }), "fa")).not.toContain("۰");
    expect(formatAmount(sample({ amountStatus: "not-applicable" }), "en")).toBe("Not applicable");
  });

  it("still shows a real stated zero amount as zero", () => {
    expect(formatAmount(sample({ currency: "IRT", fixedAmount: 0, amountStatus: "stated" }), "en")).toContain("0");
  });

  it("never presents the total programme budget as the per-project amount", () => {
    const item = sample({ currency: "EUR", totalProgramBudget: 5000000, fixedAmount: null });
    expect(formatAmount(item, "en")).toBe("Not stated");
  });

  it("formats a range with min and max and keeps the configured currency", () => {
    const item = sample({ currency: "EUR", minAmount: 10000, maxAmount: 40000 });
    const text = formatAmount(item, "en");
    expect(text).toContain("10,000");
    expect(text).toContain("40,000");
    expect(text).toContain("EUR");
  });
});
