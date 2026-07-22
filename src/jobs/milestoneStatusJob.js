const logger = require("../utils/logger");
const { runMissedMilestoneJob } = require("../services/milestoneService");

async function runMilestoneStatusJob() {
  const count = await runMissedMilestoneJob();

  logger.info("Milestone status job completed", { updated: count });
  return count;
}

module.exports = { runMilestoneStatusJob };
