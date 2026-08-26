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
    const summary = await generateWeeklySummary(
      (req.user as any).id,
      req.body.weekStart,
    );
    res.status(201).json(summary);
  },
);

summaryRouter.get("/", requireAuth, async (req, res) => {
  const summaries = await prisma.summary.findMany({
    where: { userId: (req.user as any).id },
    orderBy: { weekStart: "desc" },
  });
  res.json(summaries);
});
