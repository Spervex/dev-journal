import { createApp } from "./app";
import { config } from "./lib/config";
import { logger } from "./lib/logger";
import { scheduleCommitSync } from "./jobs/commitSync.job";

const app = createApp();

app.listen(config.port, () => {
  logger.info(`API listening on :${config.port}`);
  scheduleCommitSync();
});
