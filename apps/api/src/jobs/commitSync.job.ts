import cron from "node-cron";
import { prisma } from "../lib/prisma";
import { syncRepoCommits } from "../services/github.service";
import { logger } from "../lib/logger";

export function scheduleCommitSync() {
  // every hour
  cron.schedule("0 * * * *", async () => {
    const repos = await prisma.repo.findMany({ where: { isTracked: true } });
    for (const repo of repos) {
      try {
        const count = await syncRepoCommits(repo.id);
        logger.info(`Synced ${count} commits for ${repo.fullName}`);
      } catch (err) {
        logger.error(err, `Failed to sync ${repo.fullName}`);
      }
    }
  });
}