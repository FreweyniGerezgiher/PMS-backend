const milestoneRepository = require("../repositories/milestoneRepository");
const projectRepository = require("../repositories/projectRepository");
const { assertPermission } = require("./rbacService");
const { assertProjectReadAccess, assertProjectManageAccess } = require("./projectService");
const { notify } = require("./notificationService");
const { NotFoundError } = require("../utils/errors");
const { getPagination, buildMeta } = require("../utils/pagination");

async function createMilestone(projectId, payload, actor) {
  await assertPermission(actor, "milestone.manage");

  const project = await projectRepository.findById(projectId);
  if (!project) {
    throw new NotFoundError("Project not found");
  }

  await assertProjectManageAccess(project.id, actor);

  return milestoneRepository.create({
    project_id: projectId,
    name: payload.name,
    description: payload.description,
    due_date: payload.due_date,
    status: "pending"
  });
}

async function listMilestones(projectId, query, actor) {
  await assertPermission(actor, "milestone.view");

  const project = await projectRepository.findById(projectId);
  if (!project) {
    throw new NotFoundError("Project not found");
  }

  await assertProjectReadAccess(project.id, actor);

  const { page, limit, offset } = getPagination(query);
  const data = await milestoneRepository.listByProject(projectId, { limit, offset });
  const total = await milestoneRepository.countByProject(projectId);

  return {
    data,
    meta: buildMeta(page, limit, total)
  };
}

async function getMilestoneById(id, actor) {
  await assertPermission(actor, "milestone.view");

  const milestone = await milestoneRepository.findById(id);
  if (!milestone) {
    throw new NotFoundError("Milestone not found");
  }

  await assertProjectReadAccess(milestone.project_id, actor);
  return milestone;
}

async function updateMilestone(id, payload, actor) {
  await assertPermission(actor, "milestone.manage");

  const milestone = await milestoneRepository.findById(id);
  if (!milestone) {
    throw new NotFoundError("Milestone not found");
  }

  await assertProjectManageAccess(milestone.project_id, actor);

  return milestoneRepository.updateById(id, payload);
}

async function deleteMilestone(id, actor) {
  await assertPermission(actor, "milestone.manage");

  const milestone = await milestoneRepository.findById(id);
  if (!milestone) {
    throw new NotFoundError("Milestone not found");
  }

  await assertProjectManageAccess(milestone.project_id, actor);

  await milestoneRepository.deleteById(id);
  return { deleted: true };
}

async function achieveMilestone(id, actor) {
  await assertPermission(actor, "milestone.manage");

  const milestone = await milestoneRepository.findById(id);
  if (!milestone) {
    throw new NotFoundError("Milestone not found");
  }

  await assertProjectManageAccess(milestone.project_id, actor);

  return milestoneRepository.updateById(id, {
    status: "achieved",
    achieved_by: actor.id,
    achieved_at: new Date()
  });
}

async function runMissedMilestoneJob() {
  const dueSoon = await milestoneRepository.listPendingDueSoon(24);
  for (const m of dueSoon) {
    const project = await projectRepository.findById(m.project_id);
    if (project) {
      await notify(project.owner_id, "milestone_due", "Milestone due", `Milestone ${m.name} is due soon`, {
        milestone_id: m.id,
        project_id: m.project_id,
        due_date: m.due_date
      });
    }
  }
  await milestoneRepository.markDueNotified(dueSoon.map((m) => m.id));

  const updated = await milestoneRepository.markMissedPending();
  if (updated > 0) {
    await notify(1, "milestone_missed", "Milestones missed", `${updated} milestone(s) auto-marked missed`, { count: updated });
  }
  return updated;
}

module.exports = {
  createMilestone,
  listMilestones,
  getMilestoneById,
  updateMilestone,
  deleteMilestone,
  achieveMilestone,
  runMissedMilestoneJob
};
