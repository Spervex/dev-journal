import { prisma } from "../lib/prisma";

export async function generateWeeklySummary(userId: string, weekStart: Date) {
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);

  const commits = await prisma.commit.findMany({
    where: {
      repo: { userId },
      authoredAt: { gte: weekStart, lt: weekEnd },
    },
    include: { journalEntry: true, repo: true },
    orderBy: { authoredAt: "asc" },
  });

  const byRepo = new Map<string, typeof commits>();
  for (const c of commits) {
    const list = byRepo.get(c.repo.fullName) ?? [];
    list.push(c);
    byRepo.set(c.repo.fullName, list);
  }

  let content = `# Weekly Summary (${weekStart.toDateString()} - ${weekEnd.toDateString()})\n\n`;
  for (const [repoName, repoCommits] of byRepo) {
    content += `## ${repoName}\n`;
    for (const c of repoCommits) {
      const note = c.journalEntry?.note;
      content += `- ${c.message.split("\n")[0]}${note ? ` — *${note}*` : ""}\n`;
    }
    content += "\n";
  }

  return prisma.summary.create({
    data: { userId, weekStart, weekEnd, content },
  });
}
