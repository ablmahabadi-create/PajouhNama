export interface Opportunity {
  id: string;
  title: string;
  titleFa?: string;
  summary: string;
  summaryFa?: string;
  organization: string;
  funder?: string;
  country: string;
  countryFa?: string;
  discipline: string;
  disciplineFa?: string;
  amount?: string;
  currency?: "IRR" | "TOMAN" | "USD" | "EUR";
  deadline?: string;
  deadlineTz?: string;
  extended?: boolean;
  originalDeadline?: string;
  status: "open" | "closed" | "extended" | "cancelled";
  sourceUrl: string;
  documents?: string[];
  eligibilityTags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Organization {
  id: string;
  name: string;
  nameFa?: string;
  country: string;
  type: "government" | "foundation" | "university" | "international";
  description?: string;
}

export interface Country {
  code: string;
  name: string;
  nameFa?: string;
  flag: string;
}

export interface Discipline {
  id: string;
  name: string;
  nameFa?: string;
  icon?: string;
}

export interface FilterState {
  query?: string;
  discipline?: string[];
  country?: string[];
  organization?: string[];
  status?: string[];
  amountMin?: number;
  amountMax?: number;
  deadlineFrom?: string;
  deadlineTo?: string;
  sortBy?: "relevance" | "newest" | "deadline" | "amount";
  page?: number;
  limit?: number;
}