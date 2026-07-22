const projectService = require("../services/projectService");
const projectRepository = require("../repositories/projectRepository");
const { ok } = require("../utils/response");
const { setActivityContext } = require("../utils/activityContext");

async function createProject(req, res, next) {
  try {
    const result = await projectService.createProject(req.body, req.user);
    setActivityContext(res, { entity_type: "project", entity_id: result.id, action: "created", changes: { before: null, after: result } });
    return ok(res, result, "Project created", 201);
  } catch (err) {
    return next(err);
  }
}

async function listProjects(req, res, next) {
  try {
    const result = await projectService.listProjects(req.query, req.user);
    return ok(res, result, "Projects fetched");
  } catch (err) {
    return next(err);
  }
}

async function getProject(req, res, next) {
  try {
    const result = await projectService.getProject(Number(req.params.id), req.user);
    return ok(res, result, "Project fetched");
  } catch (err) {
    return next(err);
  }
}

async function updateProject(req, res, next) {
  try {
    const before = await projectService.getProject(Number(req.params.id), req.user);
    const result = await projectService.updateProject(Number(req.params.id), req.body, req.user);
    setActivityContext(res, { entity_type: "project", entity_id: result.id, action: "updated", changes: { before, after: result } });
    return ok(res, result, "Project updated");
  } catch (err) {
    return next(err);
  }
}

async function archiveProject(req, res, next) {
  try {
    const before = await projectRepository.findById(Number(req.params.id));
    const result = await projectService.archiveProject(Number(req.params.id), req.user);
    setActivityContext(res, { entity_type: "project", entity_id: Number(req.params.id), action: "deleted", changes: { before, after: result } });
    return ok(res, result, "Project archived");
  } catch (err) {
    return next(err);
  }
}

async function addMember(req, res, next) {
  try {
    const before = await projectRepository.listMemberUserIds(Number(req.params.id));
    const result = await projectService.addProjectMember(Number(req.params.id), req.body.user_id, req.body.member_role, req.user);
    const after = await projectRepository.listMemberUserIds(Number(req.params.id));
    setActivityContext(res, {
      entity_type: "project",
      entity_id: Number(req.params.id),
      action: "member_added",
      changes: { before: { member_user_ids: before }, after: { member_user_ids: after } }
    });
    return ok(res, result, "Project member upserted");
  } catch (err) {
    return next(err);
  }
}

async function removeMember(req, res, next) {
  try {
    const before = await projectRepository.listMemberUserIds(Number(req.params.id));
    const result = await projectService.removeProjectMember(Number(req.params.id), Number(req.params.userId), req.user);
    const after = await projectRepository.listMemberUserIds(Number(req.params.id));
    setActivityContext(res, {
      entity_type: "project",
      entity_id: Number(req.params.id),
      action: "member_removed",
      changes: { before: { member_user_ids: before }, after: { member_user_ids: after } }
    });
    return ok(res, result, "Project member removed");
  } catch (err) {
    return next(err);
  }
}

async function dashboard(req, res, next) {
  try {
    const result = await projectService.getDashboard(Number(req.params.id), req.user);
    return ok(res, result, "Project dashboard fetched");
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createProject,
  listProjects,
  getProject,
  updateProject,
  archiveProject,
  addMember,
  removeMember,
  dashboard
};
