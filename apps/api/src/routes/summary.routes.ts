import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { generateSummaryRequestSchema } from "@dev-journal/shared";
import { validateBody } from "../middleware/validate.middleware";
import { generateWeeklySummary } from "../services/summary.service";
import { prisma } from "../lib/prisma";

export const summaryRouter = Router();

summaryRouter.post(
  "/",
  requireAuth,
  validateBody(generateSummaryRequestSchema),
  async (req, res) => {
    const result = await generateWeeklySummary(
      (req.user as any).id,
      req.body.weekStart,
    );
    if (result === null) {
      return res.status(404).json({ error: "No commits found for this week" });
    }
    res.status(201).json(result);
  },
);

summaryRouter.get("/", requireAuth, async (req, res) => {
  const summaries = await prisma.summary.findMany({
    where: { userId: (req.user as any).id },
    orderBy: { weekStart: "desc" },
  });
  res.json(summaries);
});

summaryRouter.delete("/:summaryId", requireAuth, async (req, res) => {
  await prisma.summary.deleteMany({
    where: { id: req.params.summaryId, userId: (req.user as any).id },
  });
  res.status(204).end();
});
