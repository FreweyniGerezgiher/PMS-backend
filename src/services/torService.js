const torRepository = require("../repositories/torRepository");
const projectRepository = require("../repositories/projectRepository");
const { assertPermission } = require("./rbacService");
const { assertProjectReadAccess, assertProjectManageAccess } = require("./projectService");
const { notifyMany } = require("./notificationService");
const { NotFoundError, ValidationError } = require("../utils/errors");

const transitions = {
  draft: ["submitted"],
  submitted: ["under_review"],
  under_review: ["revision", "approved", "rejected"],
  revision: ["submitted"],
  approved: [],
  rejected: []
};

function assertTransition(from, to) {
  const allowed = transitions[from] || [];
  if (!allowed.includes(to)) {
    throw new ValidationError(`Invalid TOR transition: ${from} -> ${to}`);
  }
}

async function createVersionSnapshot(tor, actorId) {
  return torRepository.createVersion({
    tor_id: tor.id,
    version_no: tor.current_version,
    snapshot: JSON.stringify({
      title: tor.title,
      objectives: tor.objectives,
      scope: tor.scope,
      deliverables: tor.deliverables,
      timeline: tor.timeline,
      budget_estimate: tor.budget_estimate,
      status: tor.status
    }),
    created_by: actorId
  });
}

async function getOrCreateCurrentVersionRow(tor, actorId) {
  const existing = await torRepository.findVersionByTorAndNo(tor.id, tor.current_version);
  if (existing) {
    return existing;
  }
  return createVersionSnapshot(tor, actorId);
}

async function createTor(projectId, payload, actor) {
  await assertPermission(actor, "tor.create");

  const project = await projectRepository.findById(projectId);
  if (!project) {
    throw new NotFoundError("Project not found");
  }

  await assertProjectManageAccess(project.id, actor);

  const existing = await torRepository.findByProjectId(projectId);
  if (existing) {
    throw new ValidationError("TOR already exists for this project");
  }

  const tor = await torRepository.create({
    project_id: projectId,
    title: payload.title,
    objectives: payload.objectives,
    scope: payload.scope,
    deliverables: payload.deliverables,
    timeline: payload.timeline,
    budget_estimate: payload.budget_estimate,
    status: "draft",
    current_version: 1
  });

  await createVersionSnapshot(tor, actor.id);
  return tor;
}

async function getProjectTor(projectId, actor) {
  await assertPermission(actor, "tor.view");

  await assertProjectReadAccess(projectId, actor);

  const tor = await torRepository.findByProjectId(projectId);
  if (!tor) {
    throw new NotFoundError("TOR not found for project");
  }
  return tor;
}

async function getTorById(torId, actor) {
  await assertPermission(actor, "tor.view");

  const tor = await torRepository.findById(torId);
  if (!tor) {
    throw new NotFoundError("TOR not found");
  }

  await assertProjectReadAccess(tor.project_id, actor);
  return tor;
}

async function updateTor(torId, payload, actor) {
  await assertPermission(actor, "tor.create");

  const tor = await torRepository.findById(torId);
  if (!tor) {
    throw new NotFoundError("TOR not found");
  }

  await assertProjectManageAccess(tor.project_id, actor);

  if (!["draft", "revision"].includes(tor.status)) {
    throw new ValidationError("TOR can only be updated in draft or revision state");
  }

  const updated = await torRepository.updateById(torId, payload);
  await createVersionSnapshot(updated, actor.id);
  return updated;
}

async function transitionTor(torId, nextStatus, actor, comment) {
  await assertPermission(actor, "tor.review");

  const tor = await torRepository.findById(torId);
  if (!tor) {
    throw new NotFoundError("TOR not found");
  }

  await assertProjectManageAccess(tor.project_id, actor);

  assertTransition(tor.status, nextStatus);

  const updatePayload = { status: nextStatus };
  if (tor.status === "revision" && nextStatus === "submitted") {
    updatePayload.current_version = tor.current_version + 1;
  }

  const updated = await torRepository.updateById(torId, updatePayload);
  const memberUserIds = await projectRepository.listMemberUserIds(updated.project_id);
  const recipientIds = memberUserIds.filter((id) => id !== actor.id);

  if (comment) {
    const versionRow = await getOrCreateCurrentVersionRow(updated, actor.id);
    await torRepository.addComment({
      tor_id: torId,
      tor_version_id: versionRow.id,
      user_id: actor.id,
      comment
    });
  }

  if (nextStatus === "submitted") {
    await notifyMany(recipientIds, "tor_submitted", "TOR submitted", `TOR ${updated.title} submitted`, {
      tor_id: updated.id,
      project_id: updated.project_id
    });
  }
  if (nextStatus === "approved") {
    await notifyMany(recipientIds, "tor_approved", "TOR approved", `TOR ${updated.title} approved`, {
      tor_id: updated.id,
      project_id: updated.project_id
    });
  }
  if (nextStatus === "revision") {
    await notifyMany(recipientIds, "tor_revision_requested", "TOR revision requested", `TOR ${updated.title} needs revision`, {
      tor_id: updated.id,
      project_id: updated.project_id
    });
  }

  return updated;
}

async function uploadTorFile(torId, file, actor) {
  await assertPermission(actor, "tor.create");

  const tor = await torRepository.findById(torId);
  if (!tor) {
    throw new NotFoundError("TOR not found");
  }

  await assertProjectManageAccess(tor.project_id, actor);

  if (!file) {
    throw new ValidationError("TOR file is required");
  }

  if (!["draft", "revision"].includes(tor.status)) {
    throw new ValidationError("TOR file can only be uploaded in draft or revision state");
  }

  const versionRow = await getOrCreateCurrentVersionRow(tor, actor.id);
  return torRepository.updateVersionById(versionRow.id, {
    file_name: file.originalname,
    file_url: `/uploads/${file.filename}`,
    file_size: file.size,
    mime_type: file.mimetype
  });
}

async function listVersions(torId, actor) {
  await assertPermission(actor, "tor.view");

  const tor = await torRepository.findById(torId);
  if (!tor) {
    throw new NotFoundError("TOR not found");
  }

  await assertProjectReadAccess(tor.project_id, actor);

  return torRepository.listVersions(torId);
}

module.exports = {
  createTor,
  getProjectTor,
  getTorById,
  updateTor,
  transitionTor,
  listVersions,
  uploadTorFile
};
