const { runMilestoneStatusJob } = require("./milestoneStatusJob");
const logger = require("../utils/logger");

let intervalRef = null;

function startMilestoneScheduler() {
  if (intervalRef) {
    return;
  }

  const every24HoursMs = 24 * 60 * 60 * 1000;
  intervalRef = setInterval(async () => {
    try {
      await runMilestoneStatusJob();
    } catch (err) {
      logger.error("Milestone scheduler failed", { error: err.message });
    }
  }, every24HoursMs);

  logger.info("Milestone scheduler started");
}

module.exports = {
  startMilestoneScheduler
};
