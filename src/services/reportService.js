const reportRepository = require("../repositories/reportRepository");
const projectRepository = require("../repositories/projectRepository");
const { assertPermission } = require("./rbacService");
const { toCsv, toSimplePdfBuffer } = require("../utils/exportFormatter");
const { ValidationError } = require("../utils/errors");

async function getAccessibleProjectIds(actor) {
  if (actor?.role === "admin") {
    return null;
  }
  return projectRepository.listAccessibleProjectIds(actor.id);
}

async function getProjectProgress(actor) {
  await assertPermission(actor, "report.view");
  const projectIds = await getAccessibleProjectIds(actor);
  return reportRepository.projectProgress({ projectIds });
}

async function getTaskCompletion(actor) {
  await assertPermission(actor, "report.view");
  const projectIds = await getAccessibleProjectIds(actor);
  return reportRepository.taskCompletionByUser({ projectIds });
}

async function getTaskCompletionRatesByProjectAndUser(query, actor) {
  await assertPermission(actor, "report.view");
  const projectIds = await getAccessibleProjectIds(actor);
  return reportRepository.taskCompletionRatesByProjectAndUser({
    startDate: query.start_date || null,
    endDate: query.end_date || null,
    projectIds
  });
}

async function getTorStatus(actor) {
  await assertPermission(actor, "report.view");
  const projectIds = await getAccessibleProjectIds(actor);
  return reportRepository.torStatusOverview({ projectIds });
}

async function getMilestoneReport(actor) {
  await assertPermission(actor, "report.view");
  const projectIds = await getAccessibleProjectIds(actor);
  return reportRepository.milestoneSummary({ projectIds });
}

async function exportReport(type, format, actor) {
  await assertPermission(actor, "report.view");

  const projectIds = await getAccessibleProjectIds(actor);

  const fetchers = {
    project_progress: () => reportRepository.projectProgress({ projectIds }),
    task_completion: () => reportRepository.taskCompletionByUser({ projectIds }),
    tor_status: () => reportRepository.torStatusOverview({ projectIds }),
    milestones: () => reportRepository.milestoneSummary({ projectIds })
  };

  const fetcher = fetchers[type];
  if (!fetcher) {
    throw new ValidationError("Unsupported report type");
  }

  const rows = await fetcher();

  if (format === "csv") {
    return {
      mimeType: "text/csv",
      fileName: `${type}.csv`,
      data: Buffer.from(toCsv(rows), "utf8")
    };
  }

  if (format === "pdf") {
    return {
      mimeType: "application/pdf",
      fileName: `${type}.pdf`,
      data: toSimplePdfBuffer(`Report: ${type}`, rows)
    };
  }

  throw new ValidationError("Unsupported export format");
}

module.exports = {
  getProjectProgress,
  getTaskCompletion,
  getTaskCompletionRatesByProjectAndUser,
  getTorStatus,
  getMilestoneReport,
  exportReport
};
