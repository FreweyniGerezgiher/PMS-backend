const milestoneService = require("../services/milestoneService");
const milestoneRepository = require("../repositories/milestoneRepository");
const { ok } = require("../utils/response");
const { setActivityContext } = require("../utils/activityContext");

async function createMilestone(req, res, next) {
  try {
    const result = await milestoneService.createMilestone(Number(req.params.projectId), req.body, req.user);
    setActivityContext(res, { entity_type: "milestone", entity_id: result.id, action: "created", changes: { before: null, after: result } });
    return ok(res, result, "Milestone created", 201);
  } catch (err) {
    return next(err);
  }
}

async function listMilestones(req, res, next) {
  try {
    const result = await milestoneService.listMilestones(Number(req.params.projectId), req.query, req.user);
    return ok(res, result, "Milestones fetched");
  } catch (err) {
    return next(err);
  }
}

async function updateMilestone(req, res, next) {
  try {
    const before = await milestoneRepository.findById(Number(req.params.id));
    const result = await milestoneService.updateMilestone(Number(req.params.id), req.body, req.user);
    setActivityContext(res, { entity_type: "milestone", entity_id: result.id, action: "updated", changes: { before, after: result } });
    return ok(res, result, "Milestone updated");
  } catch (err) {
    return next(err);
  }
}

async function deleteMilestone(req, res, next) {
  try {
    const before = await milestoneRepository.findById(Number(req.params.id));
    const result = await milestoneService.deleteMilestone(Number(req.params.id), req.user);
    setActivityContext(res, { entity_type: "milestone", entity_id: Number(req.params.id), action: "deleted", changes: { before, after: null } });
    return ok(res, result, "Milestone deleted");
  } catch (err) {
    return next(err);
  }
}

async function achieveMilestone(req, res, next) {
  try {
    const before = await milestoneRepository.findById(Number(req.params.id));
    const result = await milestoneService.achieveMilestone(Number(req.params.id), req.user);
    setActivityContext(res, { entity_type: "milestone", entity_id: result.id, action: "updated", changes: { before, after: result } });
    return ok(res, result, "Milestone achieved");
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createMilestone,
  listMilestones,
  updateMilestone,
  deleteMilestone,
  achieveMilestone
};
