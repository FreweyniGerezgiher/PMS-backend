const taskRepository = require("../repositories/taskRepository");
const projectRepository = require("../repositories/projectRepository");
const userRepository = require("../repositories/userRepository");
const { assertPermission } = require("./rbacService");
const {
  assertProjectTaskGate,
  assertProjectReadAccess,
  assertProjectContributorAccess,
  assertProjectManageAccess
} = require("./projectService");
const { notify, notifyMany } = require("./notificationService");
const { NotFoundError, ForbiddenError } = require("../utils/errors");
const { getPagination, buildMeta } = require("../utils/pagination");

async function getMembershipRole(projectId, actor) {
  if (!actor || !projectId) {
    return null;
  }

  // Admins are handled by upstream checks and/or service asserts.
  if (actor.role === "admin") {
    return "admin";
  }

  const isOwner = await projectRepository.isOwner(projectId, actor.id);
  if (isOwner) {
    return "project_manager";
  }

  const membership = await projectRepository.getMembership(projectId, actor.id);
  if (!membership) {
    return null;
  }
  return membership.member_role;
}

async function assertTaskUpdateAccess(task, actor) {
  if (!task) {
    throw new NotFoundError("Task not found");
  }

  // Basic project-level gate: must not be a viewer and must be member/owner/admin.
  await assertProjectContributorAccess(task.project_id, actor);

  if (actor.role === "admin") {
    return;
  }

  const role = await getMembershipRole(task.project_id, actor);
  if (!role) {
    throw new ForbiddenError("You are not a member of this project");
  }

  if (role === "project_manager") {
    return;
  }

  // Developers can only update tasks assigned to them.
  if (role === "developer") {
    const assigned = await taskRepository.isAssignee(task.id, actor.id);
    if (!assigned) {
      throw new ForbiddenError("Developers can only update tasks assigned to them");
    }
    return;
  }

  throw new ForbiddenError("Project role does not allow this action");
}

async function assertTaskSubtaskAccess(taskId, projectId, actor) {
  await assertProjectContributorAccess(projectId, actor);

  if (actor.role === "admin") {
    return;
  }

  const role = await getMembershipRole(projectId, actor);
  if (!role) {
    throw new ForbiddenError("You are not a member of this project");
  }

  if (role === "project_manager") {
    return;
  }

  if (role === "developer") {
    const assigned = await taskRepository.isAssignee(taskId, actor.id);
    if (!assigned) {
      throw new ForbiddenError("Developers can only manage subtasks for assigned tasks");
    }
    return;
  }

  throw new ForbiddenError("Project role does not allow this action");
}

async function createTask(projectId, payload, actor) {
  await assertPermission(actor, "task.create");
  await assertProjectTaskGate(projectId);

  const project = await projectRepository.findById(projectId);
  if (!project) {
    throw new NotFoundError("Project not found");
  }

  await assertProjectManageAccess(project.id, actor);

  return taskRepository.create({ ...payload, project_id: projectId });
}

async function listProjectTasks(projectId, query, actor) {
  await assertPermission(actor, "task.view");

  const project = await projectRepository.findById(projectId);
  if (!project) {
    throw new NotFoundError("Project not found");
  }

  await assertProjectReadAccess(project.id, actor);

  const { page, limit, offset } = getPagination(query);
  const filters = {
    status: query.status,
    priority: query.priority,
    assignee_id: query.assignee ? Number(query.assignee) : undefined,
    label_id: query.label ? Number(query.label) : undefined,
    due_from: query.due_from || undefined,
    due_to: query.due_to || undefined,
    q: query.q || undefined
  };

  const data = await taskRepository.listByProject(projectId, filters, { limit, offset, orderBy: { column: "t.position", direction: "asc" } });
  const total = await taskRepository.countByProject(projectId, filters);

  return {
    data,
    meta: buildMeta(page, limit, total)
  };
}

async function listProjectTasksKanban(projectId, query, actor) {
  await assertPermission(actor, "task.view");

  const project = await projectRepository.findById(projectId);
  if (!project) {
    throw new NotFoundError("Project not found");
  }

  await assertProjectReadAccess(project.id, actor);

  const filters = {
    status: query.status,
    priority: query.priority,
    assignee_id: query.assignee ? Number(query.assignee) : undefined,
    label_id: query.label ? Number(query.label) : undefined,
    due_from: query.due_from || undefined,
    due_to: query.due_to || undefined,
    q: query.q || undefined
  };

  const data = await taskRepository.listByProject(projectId, filters, { limit: 500, offset: 0, orderBy: { column: "t.position", direction: "asc" } });
  return {
    todo: data.filter((t) => t.status === "todo"),
    in_progress: data.filter((t) => t.status === "in_progress"),
    done: data.filter((t) => t.status === "done")
  };
}

async function listProjectTasksCalendar(projectId, query, actor) {
  await assertPermission(actor, "task.view");

  const project = await projectRepository.findById(projectId);
  if (!project) {
    throw new NotFoundError("Project not found");
  }

  await assertProjectReadAccess(project.id, actor);

  const { page, limit, offset } = getPagination(query);
  const filters = {
    status: query.status,
    priority: query.priority,
    assignee_id: query.assignee ? Number(query.assignee) : undefined,
    label_id: query.label ? Number(query.label) : undefined,
    due_from: query.due_from || undefined,
    due_to: query.due_to || undefined,
    q: query.q || undefined
  };

  const data = await taskRepository.listByProject(projectId, filters, { limit, offset, orderBy: { column: "t.due_date", direction: "asc" } });
  const total = await taskRepository.countByProject(projectId, filters);

  return {
    data,
    meta: buildMeta(page, limit, total)
  };
}

async function getTask(taskId, actor) {
  await assertPermission(actor, "task.view");
  const task = await taskRepository.findById(taskId);
  if (!task) {
    throw new NotFoundError("Task not found");
  }

  await assertProjectReadAccess(task.project_id, actor);
  return task;
}

async function updateTask(taskId, payload, actor) {
  await assertPermission(actor, "task.edit");
  const task = await taskRepository.findById(taskId);
  if (!task) {
    throw new NotFoundError("Task not found");
  }

  await assertTaskUpdateAccess(task, actor);

  const updatePayload = { ...payload };
  if (Object.prototype.hasOwnProperty.call(payload, "status")) {
    if (payload.status === "done" && task.status !== "done") {
      updatePayload.completed_at = new Date();
    }
    if (payload.status !== "done" && task.status === "done") {
      updatePayload.completed_at = null;
    }
  }

  return taskRepository.updateById(taskId, updatePayload);
}

async function deleteTask(taskId, actor) {
  await assertPermission(actor, "task.delete");
  const task = await taskRepository.findById(taskId);
  if (!task) {
    throw new NotFoundError("Task not found");
  }

  await assertProjectManageAccess(task.project_id, actor);
  await taskRepository.deleteById(taskId);
  return { deleted: true };
}

async function createSubtask(taskId, payload, actor) {
  await assertPermission(actor, "task.edit");
  const task = await taskRepository.findById(taskId);
  if (!task) {
    throw new NotFoundError("Task not found");
  }

  await assertTaskSubtaskAccess(task.id, task.project_id, actor);
  return taskRepository.createSubtask({ task_id: taskId, ...payload });
}

async function updateSubtask(subtaskId, payload, actor) {
  await assertPermission(actor, "task.edit");
  // Subtasks are always scoped to a task/project; verify membership via join-like read.
  const subtask = await taskRepository.findSubtaskById(subtaskId);
  if (!subtask) {
    throw new NotFoundError("Subtask not found");
  }
  await assertTaskSubtaskAccess(subtask.task_id, subtask.project_id, actor);
  return taskRepository.updateSubtask(subtaskId, payload);
}

async function deleteSubtask(subtaskId, actor) {
  await assertPermission(actor, "task.edit");
  const subtask = await taskRepository.findSubtaskById(subtaskId);
  if (!subtask) {
    throw new NotFoundError("Subtask not found");
  }
  await assertTaskSubtaskAccess(subtask.task_id, subtask.project_id, actor);
  await taskRepository.deleteSubtask(subtaskId);
  return { deleted: true };
}

async function assignTask(taskId, userId, actor) {
  await assertPermission(actor, "task.assign");

  const [task, user] = await Promise.all([
    taskRepository.findById(taskId),
    userRepository.findById(userId)
  ]);

  if (!task) {
    throw new NotFoundError("Task not found");
  }
  if (!user) {
    throw new NotFoundError("User not found");
  }

  await assertProjectManageAccess(task.project_id, actor);

  if (actor.role !== "admin") {
    const [isMember, isOwner] = await Promise.all([
      projectRepository.isMember(task.project_id, userId),
      projectRepository.isOwner(task.project_id, userId)
    ]);
    if (!isMember && !isOwner) {
      throw new NotFoundError("User is not a member of this project");
    }
  }

  const assignment = await taskRepository.assignUser(taskId, userId);

  await notify(userId, "task_assigned", "Task assigned", `You were assigned to task ${task.title}`, {
    task_id: taskId,
    project_id: task.project_id
  });

  const memberUserIds = await projectRepository.listMemberUserIds(task.project_id);
  const recipientIds = memberUserIds.filter((id) => id !== userId && id !== actor.id);
  await notifyMany(recipientIds, "task_status_changed", "Task assignment updated", `Task ${task.title} was assigned`, {
    task_id: taskId,
    assigned_user_id: userId,
    project_id: task.project_id
  });

  return assignment;
}

async function unassignTask(taskId, userId, actor) {
  await assertPermission(actor, "task.assign");
  const task = await taskRepository.findById(taskId);
  if (!task) {
    throw new NotFoundError("Task not found");
  }
  await assertProjectManageAccess(task.project_id, actor);
  await taskRepository.unassignUser(taskId, userId);
  return { removed: true };
}

module.exports = {
  createTask,
  listProjectTasks,
  listProjectTasksKanban,
  listProjectTasksCalendar,
  getTask,
  updateTask,
  deleteTask,
  createSubtask,
  updateSubtask,
  deleteSubtask,
  assignTask,
  unassignTask
};
