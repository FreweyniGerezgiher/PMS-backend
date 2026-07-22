const labelRepository = require("../repositories/labelRepository");
const projectRepository = require("../repositories/projectRepository");
const taskRepository = require("../repositories/taskRepository");
const { assertPermission } = require("./rbacService");
const { assertProjectReadAccess, assertProjectContributorAccess, assertProjectManageAccess } = require("./projectService");
const { NotFoundError, ValidationError } = require("../utils/errors");
const { getPagination, buildMeta } = require("../utils/pagination");

async function createLabel(payload, actor) {
  await assertPermission(actor, "label.manage");

  const project = await projectRepository.findById(payload.project_id);
  if (!project) {
    throw new NotFoundError("Project not found");
  }

  await assertProjectManageAccess(project.id, actor);

  return labelRepository.create(payload);
}

async function listProjectLabels(projectId, query, actor) {
  await assertPermission(actor, "label.view");

  const project = await projectRepository.findById(projectId);
  if (!project) {
    throw new NotFoundError("Project not found");
  }

  await assertProjectReadAccess(project.id, actor);

  const { page, limit, offset } = getPagination(query);
  const data = await labelRepository.listByProject(projectId, { limit, offset });
  const total = await labelRepository.countByProject(projectId);

  return {
    data,
    meta: buildMeta(page, limit, total)
  };
}

async function getLabelById(id, actor) {
  await assertPermission(actor, "label.view");

  const label = await labelRepository.findById(id);
  if (!label) {
    throw new NotFoundError("Label not found");
  }

  await assertProjectReadAccess(label.project_id, actor);
  return label;
}

async function updateLabel(id, payload, actor) {
  await assertPermission(actor, "label.manage");

  const label = await labelRepository.findById(id);
  if (!label) {
    throw new NotFoundError("Label not found");
  }

  await assertProjectManageAccess(label.project_id, actor);

  return labelRepository.updateById(id, payload);
}

async function deleteLabel(id, actor) {
  await assertPermission(actor, "label.manage");

  const label = await labelRepository.findById(id);
  if (!label) {
    throw new NotFoundError("Label not found");
  }

  await assertProjectManageAccess(label.project_id, actor);

  await labelRepository.deleteById(id);
  return { deleted: true };
}

async function attachLabel(taskId, labelId, actor) {
  await assertPermission(actor, "label.manage");

  const [task, label] = await Promise.all([
    taskRepository.findById(taskId),
    labelRepository.findById(labelId)
  ]);

  if (!task) {
    throw new NotFoundError("Task not found");
  }
  if (!label) {
    throw new NotFoundError("Label not found");
  }

  if (Number(task.project_id) !== Number(label.project_id)) {
    throw new ValidationError("Label does not belong to task's project");
  }

  await assertProjectContributorAccess(task.project_id, actor);

  return labelRepository.attachToTask(taskId, labelId);
}

async function removeLabel(taskId, labelId, actor) {
  await assertPermission(actor, "label.manage");

  const [task, label] = await Promise.all([
    taskRepository.findById(taskId),
    labelRepository.findById(labelId)
  ]);

  if (!task) {
    throw new NotFoundError("Task not found");
  }
  if (!label) {
    throw new NotFoundError("Label not found");
  }

  if (Number(task.project_id) !== Number(label.project_id)) {
    throw new ValidationError("Label does not belong to task's project");
  }

  await assertProjectContributorAccess(task.project_id, actor);

  await labelRepository.removeFromTask(taskId, labelId);
  return { removed: true };
}

module.exports = {
  createLabel,
  listProjectLabels,
  getLabelById,
  updateLabel,
  deleteLabel,
  attachLabel,
  removeLabel
};
