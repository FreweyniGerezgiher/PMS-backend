const reportService = require("../services/reportService");
const { ok } = require("../utils/response");

async function projectProgress(req, res, next) {
  try {
    const result = await reportService.getProjectProgress(req.user);
    return ok(res, result, "Project progress report generated");
  } catch (err) {
    return next(err);
  }
}

async function taskCompletion(req, res, next) {
  try {
    const result = await reportService.getTaskCompletion(req.user);
    return ok(res, result, "Task completion report generated");
  } catch (err) {
    return next(err);
  }
}

async function taskCompletionRates(req, res, next) {
  try {
    const result = await reportService.getTaskCompletionRatesByProjectAndUser(req.query, req.user);
    return ok(res, result, "Task completion rates report generated");
  } catch (err) {
    return next(err);
  }
}

async function torStatus(req, res, next) {
  try {
    const result = await reportService.getTorStatus(req.user);
    return ok(res, result, "TOR status report generated");
  } catch (err) {
    return next(err);
  }
}

async function milestones(req, res, next) {
  try {
    const result = await reportService.getMilestoneReport(req.user);
    return ok(res, result, "Milestone report generated");
  } catch (err) {
    return next(err);
  }
}

async function exportProjectProgress(req, res, next) {
  try {
    const format = (req.query.format || "csv").toLowerCase();
    const result = await reportService.exportReport("project_progress", format, req.user);
    res.setHeader("Content-Type", result.mimeType);
    res.setHeader("Content-Disposition", `attachment; filename="${result.fileName}"`);
    return res.status(200).send(result.data);
  } catch (err) {
    return next(err);
  }
}

async function exportTaskCompletion(req, res, next) {
  try {
    const format = (req.query.format || "csv").toLowerCase();
    const result = await reportService.exportReport("task_completion", format, req.user);
    res.setHeader("Content-Type", result.mimeType);
    res.setHeader("Content-Disposition", `attachment; filename="${result.fileName}"`);
    return res.status(200).send(result.data);
  } catch (err) {
    return next(err);
  }
}

async function exportTorStatus(req, res, next) {
  try {
    const format = (req.query.format || "csv").toLowerCase();
    const result = await reportService.exportReport("tor_status", format, req.user);
    res.setHeader("Content-Type", result.mimeType);
    res.setHeader("Content-Disposition", `attachment; filename="${result.fileName}"`);
    return res.status(200).send(result.data);
  } catch (err) {
    return next(err);
  }
}

async function exportMilestones(req, res, next) {
  try {
    const format = (req.query.format || "csv").toLowerCase();
    const result = await reportService.exportReport("milestones", format, req.user);
    res.setHeader("Content-Type", result.mimeType);
    res.setHeader("Content-Disposition", `attachment; filename="${result.fileName}"`);
    return res.status(200).send(result.data);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  projectProgress,
  taskCompletion,
  taskCompletionRates,
  torStatus,
  milestones,
  exportProjectProgress,
  exportTaskCompletion,
  exportTorStatus,
  exportMilestones
};
