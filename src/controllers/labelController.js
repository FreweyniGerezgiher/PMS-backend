const labelService = require("../services/labelService");
const labelRepository = require("../repositories/labelRepository");
const { ok } = require("../utils/response");
const { setActivityContext } = require("../utils/activityContext");

async function createLabel(req, res, next) {
  try {
    const result = await labelService.createLabel(req.body, req.user);
    setActivityContext(res, { entity_type: "label", entity_id: result.id, action: "created", changes: { before: null, after: result } });
    return ok(res, result, "Label created", 201);
  } catch (err) {
    return next(err);
  }
}

async function listProjectLabels(req, res, next) {
  try {
    const result = await labelService.listProjectLabels(Number(req.params.projectId), req.query, req.user);
    return ok(res, result, "Labels fetched");
  } catch (err) {
    return next(err);
  }
}

async function updateLabel(req, res, next) {
  try {
    const before = await labelRepository.findById(Number(req.params.id));
    const result = await labelService.updateLabel(Number(req.params.id), req.body, req.user);
    setActivityContext(res, { entity_type: "label", entity_id: result.id, action: "updated", changes: { before, after: result } });
    return ok(res, result, "Label updated");
  } catch (err) {
    return next(err);
  }
}

async function deleteLabel(req, res, next) {
  try {
    const before = await labelRepository.findById(Number(req.params.id));
    const result = await labelService.deleteLabel(Number(req.params.id), req.user);
    setActivityContext(res, { entity_type: "label", entity_id: Number(req.params.id), action: "deleted", changes: { before, after: null } });
    return ok(res, result, "Label deleted");
  } catch (err) {
    return next(err);
  }
}

async function attachLabel(req, res, next) {
  try {
    const before = await labelRepository.listTaskLabelIds(Number(req.params.taskId));
    const result = await labelService.attachLabel(Number(req.params.taskId), Number(req.params.labelId), req.user);
    const after = await labelRepository.listTaskLabelIds(Number(req.params.taskId));
    setActivityContext(res, { entity_type: "task", entity_id: Number(req.params.taskId), action: "updated", changes: { before: { label_ids: before }, after: { label_ids: after } } });
    return ok(res, result, "Label attached");
  } catch (err) {
    return next(err);
  }
}

async function removeLabel(req, res, next) {
  try {
    const before = await labelRepository.listTaskLabelIds(Number(req.params.taskId));
    const result = await labelService.removeLabel(Number(req.params.taskId), Number(req.params.labelId), req.user);
    const after = await labelRepository.listTaskLabelIds(Number(req.params.taskId));
    setActivityContext(res, { entity_type: "task", entity_id: Number(req.params.taskId), action: "updated", changes: { before: { label_ids: before }, after: { label_ids: after } } });
    return ok(res, result, "Label detached");
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createLabel,
  listProjectLabels,
  updateLabel,
  deleteLabel,
  attachLabel,
  removeLabel
};
