import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { prisma } from "../lib/prisma";
import { getDecryptedToken } from "../lib/passport";

export const reposRouter = Router();

reposRouter.get("/github", requireAuth, async (req, res) => {
  const { Octokit } = await import("octokit");
  const user = req.user as any;
  const token = getDecryptedToken(user);
  const octokit = new Octokit({ auth: token });

  const { data: repos } = await octokit.rest.repos.listForAuthenticatedUser({
    sort: "updated",
    per_page: 100,
    type: "owner",
  });

  const tracked = await prisma.repo.findMany({
    where: { userId: user.id },
    select: { fullName: true, isTracked: true },
  });

  const trackedMap = new Map(tracked.map((r) => [r.fullName, r.isTracked]));

  const result = repos.map((r) => ({
    fullName: r.full_name,
    description: r.description,
    language: r.language,
    updatedAt: r.updated_at,
    isTracked: trackedMap.has(r.full_name),
    isPaused: trackedMap.get(r.full_name) === false,
  }));

  res.json(result);
});

reposRouter.get("/", requireAuth, async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page as string) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
  const skip = (page - 1) * limit;

  const [repos, total] = await Promise.all([
    prisma.repo.findMany({
      where: { userId: (req.user as any).id },
      skip,
      take: limit,
      orderBy: { fullName: "asc" },
    }),
    prisma.repo.count({ where: { userId: (req.user as any).id } }),
  ]);

  res.json({
    data: repos,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

reposRouter.post("/", requireAuth, async (req, res) => {
  const { fullName } = req.body;
  const repo = await prisma.repo.create({
    data: { userId: (req.user as any).id, fullName, isTracked: true },
  });
  res.status(201).json(repo);
});

reposRouter.patch("/:repoId", requireAuth, async (req, res) => {
  const { isTracked } = req.body;
  const repo = await prisma.repo.updateMany({
    where: { id: req.params.repoId, userId: (req.user as any).id },
    data: { isTracked },
  });
  res.json(repo);
});

reposRouter.delete("/:fullName(*)", requireAuth, async (req, res) => {
  await prisma.repo.deleteMany({
    where: { userId: (req.user as any).id, fullName: req.params.fullName },
  });
  res.status(204).end();
});

reposRouter.post("/sync/:fullName(*)", requireAuth, async (req, res) => {
  const repo = await prisma.repo.findFirst({
    where: { userId: (req.user as any).id, fullName: req.params.fullName },
  });
  if (!repo) return res.status(404).json({ error: "Repo not found" });
  const { syncRepoCommits } = await import("../services/github.service");
  const count = await syncRepoCommits(repo.id);
  res.json({ synced: count });
});
