import { z } from "zod";

export const opportunityFilterSchema = z.object({
  query: z.string().optional(),
  discipline: z.array(z.string()).optional(),
  country: z.array(z.string()).optional(),
  organization: z.array(z.string()).optional(),
  status: z.array(z.string()).optional(),
  amountMin: z.number().positive().optional(),
  amountMax: z.number().positive().optional(),
  deadlineFrom: z.string().datetime().optional(),
  deadlineTo: z.string().datetime().optional(),
  sortBy: z
    .enum(["relevance", "newest", "deadline", "amount"])
    .optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});

export type FilterInput = z.infer<typeof opportunityFilterSchema>;

export const searchQuerySchema = z
  .string()
  .min(1, "查询不能为空")
  .max(200, "查询过长");