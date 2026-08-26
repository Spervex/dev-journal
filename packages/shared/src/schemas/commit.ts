import { z } from "zod";

export const commitSchema = z.object({
  id: z.string().uuid(),
  repoId: z.string().uuid(),
  sha: z.string(),
  message: z.string(),
  authoredAt: z.coerce.date(),
  url: z.string().url(),
});

export type Commit = z.infer<typeof commitSchema>;

export const journalEntrySchema = z.object({
  id: z.string().uuid(),
  commitId: z.string().uuid(),
  note: z.string().min(1).max(2000),
  createdAt: z.coerce.date(),
});

export type JournalEntry = z.infer<typeof journalEntrySchema>;
