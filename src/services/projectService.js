const projectRepository = require("../repositories/projectRepository");
const torRepository = require("../repositories/torRepository");
const { assertPermission } = require("./rbacService");
const { notify } = require("./notificationService");
const { NotFoundError, ForbiddenError } = require("../utils/errors");
const { getPagination, buildMeta } = require("../utils/pagination");

async function isProjectOwner(projectId, userId) {
  if (!projectId || !userId) {
    return false;
  }
  return projectRepository.isOwner(projectId, userId);
}

async function isProjectMember(projectId, userId) {
  if (!projectId || !userId) {
    return false;
  }
  return projectRepository.isMember(projectId, userId);
}

async function assertProjectReadAccess(projectId, actor) {
  if (!actor) {
    throw new ForbiddenError("No user context available");
  }
  if (actor.role === "admin") {
    return;
  }

  const [owner, member] = await Promise.all([
    isProjectOwner(projectId, actor.id),
    isProjectMember(projectId, actor.id)
  ]);

  if (!owner && !member) {
    throw new ForbiddenError("You are not allowed to access this project");
  }
}

async function assertProjectContributorAccess(projectId, actor) {
  if (!actor) {
    throw new ForbiddenError("No user context available");
  }
  if (actor.role === "admin") {
    return;
  }

  if (await isProjectOwner(projectId, actor.id)) {
    return;
  }

  const membership = await projectRepository.getMembership(projectId, actor.id);
  if (!membership) {
    throw new ForbiddenError("You are not a member of this project");
  }

  if (membership.member_role === "viewer") {
    throw new ForbiddenError("Project role does not allow this action");
  }
}

async function assertProjectManageAccess(projectId, actor) {
  if (!actor) {
    throw new ForbiddenError("No user context available");
  }
  if (actor.role === "admin") {
    return;
  }

  if (await isProjectOwner(projectId, actor.id)) {
    return;
  }

  const membership = await projectRepository.getMembership(projectId, actor.id);
  if (!membership) {
    throw new ForbiddenError("You are not a member of this project");
  }

  if (membership.member_role !== "project_manager") {
    throw new ForbiddenError("Project role does not allow this action");
  }
}

async function createProject(payload, actor) {
  await assertPermission(actor, "project.create");

  const project = await projectRepository.create({
    ...payload,
    owner_id: actor.id
  });

  await projectRepository.addMember(project.id, actor.id, "project_manager");
  return project;
}

async function listProjects(query, actor) {
  await assertPermission(actor, "project.view");

  const { page, limit, offset } = getPagination(query);

  if (actor.role === "admin") {
    const data = await projectRepository.list({ limit, offset });
    const total = await projectRepository.countAll();
    return {
      data,
      meta: buildMeta(page, limit, total)
    };
  }

  const data = await projectRepository.listAccessibleByUser(actor.id, { limit, offset });
  const total = await projectRepository.countAccessibleByUser(actor.id);

  return {
    data,
    meta: buildMeta(page, limit, total)
  };
}

async function getProject(id, actor) {
  await assertPermission(actor, "project.view");

  const project = await projectRepository.findById(id);
  if (!project) {
    throw new NotFoundError("Project not found");
  }

  await assertProjectReadAccess(project.id, actor);

  return project;
}

async function updateProject(id, payload, actor) {
  await assertPermission(actor, "project.edit");
  const project = await projectRepository.findById(id);
  if (!project) {
    throw new NotFoundError("Project not found");
  }

  await assertProjectManageAccess(project.id, actor);
  return projectRepository.updateById(id, payload);
}

async function archiveProject(id, actor) {
  await assertPermission(actor, "project.delete");
  const project = await projectRepository.findById(id);
  if (!project) {
    throw new NotFoundError("Project not found");
  }

  await assertProjectManageAccess(project.id, actor);
  return projectRepository.archiveById(id);
}

async function addProjectMember(projectId, userId, memberRole, actor) {
  await assertPermission(actor, "project.edit");

  const project = await projectRepository.findById(projectId);
  if (!project) {
    throw new NotFoundError("Project not found");
  }

  await assertProjectManageAccess(project.id, actor);

  const result = await projectRepository.addMember(projectId, userId, memberRole);

  if (userId && userId !== actor.id) {
    await notify(userId, "project_member_added", "Added to project", `You were added to project ${project.name}`, {
      project_id: projectId,
      member_role: memberRole
    });
  }

  return result;
}

async function removeProjectMember(projectId, userId, actor) {
  await assertPermission(actor, "project.edit");

  const project = await projectRepository.findById(projectId);
  if (!project) {
    throw new NotFoundError("Project not found");
  }

  await assertProjectManageAccess(project.id, actor);

  await projectRepository.removeMember(projectId, userId);
  return { removed: true };
}

async function getDashboard(projectId, actor) {
  await assertPermission(actor, "project.view");

  const project = await projectRepository.findById(projectId);
  if (!project) {
    throw new NotFoundError("Project not found");
  }

  await assertProjectReadAccess(project.id, actor);

  const dashboard = await projectRepository.dashboard(projectId);
  const tor = await torRepository.findByProjectId(projectId);

  return {
    project,
    tor_status: tor?.status || null,
    ...dashboard
  };
}

async function assertProjectTaskGate(projectId) {
  const tor = await torRepository.findByProjectId(projectId);
  if (!tor || tor.status !== "approved") {
    throw new ForbiddenError("Task operations require approved TOR");
  }
}

module.exports = {
  isProjectMember,
  isProjectOwner,
  assertProjectReadAccess,
  assertProjectContributorAccess,
  assertProjectManageAccess,
  createProject,
  listProjects,
  getProject,
  updateProject,
  archiveProject,
  addProjectMember,
  removeProjectMember,
  getDashboard,
  assertProjectTaskGate
};
