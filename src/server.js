const app = require("./app");
const env = require("./config/env");
const logger = require("./utils/logger");
const { startMilestoneScheduler } = require("./jobs/milestoneScheduler");

app.listen(env.port, () => {
  logger.info(`PMS backend running on port ${env.port}`);
  if (env.nodeEnv !== "test") {
    startMilestoneScheduler();
  }
});
