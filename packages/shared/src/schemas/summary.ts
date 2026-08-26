import { z } from "zod";

export const summarySchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  weekStart: z.coerce.date(),
  weekEnd: z.coerce.date(),
  content: z.string(),
  generatedAt: z.coerce.date(),
});

export type Summary = z.infer<typeof summarySchema>;

export const generateSummaryRequestSchema = z.object({
  weekStart: z.coerce.date(),
});
