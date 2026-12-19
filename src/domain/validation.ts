import { z } from "zod";

/** Boundary validation for unknown URL/form input. No `any` escapes these schemas. */

export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected ISO date (YYYY-MM-DD)")
  .refine((value) => {
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }, "Invalid calendar date");

const optionalText = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().max(2000).optional(),
);

const optionalEmail = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().email("Invalid email address").optional(),
);

const httpUrl = z
  .string()
  .url("Invalid URL")
  .refine((value) => {
    try {
      return ["http:", "https:"].includes(new URL(value).protocol);
    } catch {
      return false;
    }
  }, "Only http(s) URLs are allowed");

export const searchQuerySchema = z
  .string()
  .max(200, "Query is too long")
  .transform((value) => value.trim());

export const searchFiltersSchema = z.object({
  q: searchQuerySchema.default(""),
  collection: z
    .enum(["all", "open", "needs", "upcoming", "rolling", "closed", "archive"])
    .default("all"),
  country: z.array(z.string()).default([]),
  discipline: z.array(z.string()).default([]),
  type: z.array(z.string()).default([]),
  sort: z
    .enum(["relevance", "deadline", "newest", "alpha", "amountDesc", "amountAsc"])
    .default("relevance"),
  dueFrom: isoDateSchema.or(z.literal("")).default(""),
  dueTo: isoDateSchema.or(z.literal("")).default(""),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(12),
});

export const opportunitySuggestionSchema = z.object({
  url: httpUrl,
  title: optionalText,
  organization: optionalText,
  summary: optionalText,
  email: optionalEmail,
});

export const linkSuggestionSchema = z.object({
  url: httpUrl,
  email: optionalEmail,
});

export const errorReportSchema = z.object({
  url: httpUrl,
  type: z.enum(["title", "deadline", "link", "other"]),
  description: z.string().trim().min(1, "Description is required").max(4000),
  email: optionalEmail,
});

export const contactSchema = z.object({
  email: z.string().email("Invalid email address"),
  message: z.string().trim().min(1, "Message is required").max(4000),
});

export const profileSchema = z.object({
  displayName: z.string().max(200).default(""),
  email: optionalEmail,
  researchAreas: z.array(z.string().max(120)).max(30).default([]),
  mainDisciplineId: z.string().max(120).default(""),
  preferredCountries: z.array(z.string().max(10)).max(50).default([]),
  languages: z.array(z.string().max(20)).max(20).default([]),
});

export const plannerTaskSchema = z.object({
  opportunityId: z.string().min(1),
  title: z.string().trim().min(1, "Title is required").max(200),
  description: z.string().max(4000).default(""),
  priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
  status: z.enum(["todo", "in_progress", "done"]).default("todo"),
  dueDate: isoDateSchema.or(z.literal("")).default(""),
  reminderDate: isoDateSchema.or(z.literal("")).default(""),
});

export const folderSchema = z.object({
  name: z.string().trim().min(1, "Folder name is required").max(60),
  description: z.string().max(300).default(""),
});

export const savedSearchSchema = z.object({
  name: z.string().trim().min(1).max(120),
  q: z.string().max(200).default(""),
  filters: searchFiltersSchema.omit({ page: true, pageSize: true }).partial().default({}),
});

export type OpportunitySuggestionInput = z.infer<typeof opportunitySuggestionSchema>;
export type ErrorReportInput = z.infer<typeof errorReportSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type PlannerTaskInput = z.infer<typeof plannerTaskSchema>;
