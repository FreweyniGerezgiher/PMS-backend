const torService = require("../services/torService");
const torRepository = require("../repositories/torRepository");
const { ok } = require("../utils/response");
const { setActivityContext } = require("../utils/activityContext");

async function createTor(req, res, next) {
  try {
    const result = await torService.createTor(Number(req.params.projectId), req.body, req.user);
    setActivityContext(res, { entity_type: "tor", entity_id: result.id, action: "created", changes: { before: null, after: result } });
    return ok(res, result, "TOR created", 201);
  } catch (err) {
    return next(err);
  }
}

async function getProjectTor(req, res, next) {
  try {
    const result = await torService.getProjectTor(Number(req.params.projectId), req.user);
    return ok(res, result, "TOR fetched");
  } catch (err) {
    return next(err);
  }
}

async function updateTor(req, res, next) {
  try {
    const before = await torService.getTorById(Number(req.params.id), req.user);
    const result = await torService.updateTor(Number(req.params.id), req.body, req.user);
    setActivityContext(res, { entity_type: "tor", entity_id: result.id, action: "updated", changes: { before, after: result } });
    return ok(res, result, "TOR updated");
  } catch (err) {
    return next(err);
  }
}

async function submitTor(req, res, next) {
  try {
    const before = await torService.getTorById(Number(req.params.id), req.user);
    const result = await torService.transitionTor(Number(req.params.id), "submitted", req.user, req.body.comment);
    setActivityContext(res, { entity_type: "tor", entity_id: result.id, action: "status_changed", changes: { before, after: result } });
    return ok(res, result, "TOR submitted");
  } catch (err) {
    return next(err);
  }
}

async function reviewTor(req, res, next) {
  try {
    const before = await torService.getTorById(Number(req.params.id), req.user);
    const result = await torService.transitionTor(Number(req.params.id), "under_review", req.user, req.body.comment);
    setActivityContext(res, { entity_type: "tor", entity_id: result.id, action: "status_changed", changes: { before, after: result } });
    return ok(res, result, "TOR moved to review");
  } catch (err) {
    return next(err);
  }
}

async function requestRevision(req, res, next) {
  try {
    const before = await torService.getTorById(Number(req.params.id), req.user);
    const result = await torService.transitionTor(Number(req.params.id), "revision", req.user, req.body.comment);
    setActivityContext(res, { entity_type: "tor", entity_id: result.id, action: "status_changed", changes: { before, after: result } });
    return ok(res, result, "TOR revision requested");
  } catch (err) {
    return next(err);
  }
}

async function approveTor(req, res, next) {
  try {
    const before = await torService.getTorById(Number(req.params.id), req.user);
    const result = await torService.transitionTor(Number(req.params.id), "approved", req.user, req.body.comment);
    setActivityContext(res, { entity_type: "tor", entity_id: result.id, action: "status_changed", changes: { before, after: result } });
    return ok(res, result, "TOR approved");
  } catch (err) {
    return next(err);
  }
}

async function rejectTor(req, res, next) {
  try {
    const before = await torService.getTorById(Number(req.params.id), req.user);
    const result = await torService.transitionTor(Number(req.params.id), "rejected", req.user, req.body.comment);
    setActivityContext(res, { entity_type: "tor", entity_id: result.id, action: "status_changed", changes: { before, after: result } });
    return ok(res, result, "TOR rejected");
  } catch (err) {
    return next(err);
  }
}

async function listVersions(req, res, next) {
  try {
    const result = await torService.listVersions(Number(req.params.id), req.user);
    return ok(res, result, "TOR versions fetched");
  } catch (err) {
    return next(err);
  }
}

async function uploadTorFile(req, res, next) {
  try {
    const tor = await torRepository.findById(Number(req.params.id));
    const before = tor ? await torRepository.findVersionByTorAndNo(tor.id, tor.current_version) : null;
    const result = await torService.uploadTorFile(Number(req.params.id), req.file, req.user);
    setActivityContext(res, { entity_type: "tor", entity_id: Number(req.params.id), action: "updated", changes: { before, after: result } });
    return ok(res, result, "TOR file uploaded");
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createTor,
  getProjectTor,
  updateTor,
  submitTor,
  reviewTor,
  requestRevision,
  approveTor,
  rejectTor,
  listVersions,
  uploadTorFile
};
