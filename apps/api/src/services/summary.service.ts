import { prisma } from "../lib/prisma";
import { ai, AI_MODEL } from "../lib/ai";
import { logger } from "../lib/logger";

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

  if (commits.length === 0) {
    return null;
  }

  const byRepo = new Map<string, typeof commits>();
  for (const c of commits) {
    const list = byRepo.get(c.repo.fullName) ?? [];
    list.push(c);
    byRepo.set(c.repo.fullName, list);
  }

  const raw = [...byRepo.entries()]
    .map(
      ([repo, repoCommits]) =>
        `## ${repo}\n` +
        repoCommits
          .map((c) => {
            const note = c.journalEntry?.note;
            return `- ${c.message.split("\n")[0]}${note ? ` (note: ${note})` : ""}`;
          })
          .join("\n")
    )
    .join("\n\n");

  const byDay = new Map<string, typeof commits>();
  for (const c of commits) {
    const day = new Date(c.authoredAt).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
    const list = byDay.get(day) ?? [];
    list.push(c);
    byDay.set(day, list);
  }

  const dailyData = [...byDay.entries()]
    .map(
      ([day, dayCommits]) =>
        `### ${day}\n` +
        dayCommits
          .map((c) => {
            const note = c.journalEntry?.note;
            return `- [${c.repo.fullName}] ${c.message.split("\n")[0]}${note ? ` (note: ${note})` : ""}`;
          })
          .join("\n")
    )
    .join("\n\n");

  const prompt = `Write a student dev journal entry. For each day with commits, use "## Day, Date" then bullet points of what was built and learned. Keep bullets short and simple.

Commits:
${dailyData}

Format:
## Day, Date
- What I built
- What I learned
- What I did

Write in first person. Skip days with no commits.`;

  try {
    logger.info({ model: AI_MODEL, baseURL: process.env.AI_BASE_URL }, "Calling AI for summary");
    const response = await ai.chat.completions.create({
      model: AI_MODEL,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.4,
      max_tokens: 512,
    });

    logger.info({ responseContent: response.choices[0]?.message?.content }, "AI response received");

    const content =
      response.choices[0]?.message?.content ?? buildFallbackContent(byRepo, weekStart, weekEnd);

    return prisma.summary.create({
      data: { userId, weekStart, weekEnd, content },
    });
  } catch (err: any) {
    logger.error({ error: err.message, status: err.status, statusText: err.statusText }, "AI summary failed, using fallback");
    const content = buildFallbackContent(byRepo, weekStart, weekEnd);
    return prisma.summary.create({
      data: { userId, weekStart, weekEnd, content },
    });
  }
}

function buildFallbackContent(
  byRepo: Map<string, any[]>,
  weekStart: Date,
  weekEnd: Date
): string {
  let content = `# Weekly Journal (${weekStart.toDateString()} – ${weekEnd.toDateString()})\n\n`;
  for (const [repoName, repoCommits] of byRepo) {
    content += `## ${repoName}\n`;
    for (const c of repoCommits) {
      const note = c.journalEntry?.note;
      content += `- ${c.message.split("\n")[0]}${note ? ` — *${note}*` : ""}\n`;
    }
    content += "\n";
  }
  return content;
}
