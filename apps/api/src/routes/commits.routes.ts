import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate.middleware";
import { journalEntrySchema } from "@dev-journal/shared";
import { prisma } from "../lib/prisma";

export const commitsRouter = Router();

commitsRouter.get("/", requireAuth, async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page as string) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));
  const skip = (page - 1) * limit;

  const where = { repo: { userId: (req.user as any).id } };

  const [commits, total] = await Promise.all([
    prisma.commit.findMany({
      where,
      include: { journalEntry: true },
      orderBy: { authoredAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.commit.count({ where }),
  ]);

  res.json({
    data: commits,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

commitsRouter.post(
  "/:commitId/note",
  requireAuth,
  validateBody(journalEntrySchema.pick({ note: true })),
  async (req, res) => {
    if (!req.body.note) {
      await prisma.journalEntry.deleteMany({
        where: { commitId: req.params.commitId },
      });
      return res.json(null);
    }
    const entry = await prisma.journalEntry.upsert({
      where: { commitId: req.params.commitId },
      update: { note: req.body.note },
      create: { commitId: req.params.commitId, note: req.body.note },
    });
    res.json(entry);
  },
);
