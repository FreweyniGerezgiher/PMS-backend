const taskService = require("../services/taskService");
const taskRepository = require("../repositories/taskRepository");
const { ok } = require("../utils/response");
const { setActivityContext } = require("../utils/activityContext");

async function createTask(req, res, next) {
  try {
    const result = await taskService.createTask(Number(req.params.projectId), req.body, req.user);
    setActivityContext(res, { entity_type: "task", entity_id: result.id, action: "created", changes: { before: null, after: result } });
    return ok(res, result, "Task created", 201);
  } catch (err) {
    return next(err);
  }
}

async function listProjectTasks(req, res, next) {
  try {
    const result = await taskService.listProjectTasks(Number(req.params.projectId), req.query, req.user);
    return ok(res, result, "Tasks fetched");
  } catch (err) {
    return next(err);
  }
}

async function listProjectTasksKanban(req, res, next) {
  try {
    const result = await taskService.listProjectTasksKanban(Number(req.params.projectId), req.query, req.user);
    return ok(res, result, "Kanban tasks fetched");
  } catch (err) {
    return next(err);
  }
}

async function listProjectTasksCalendar(req, res, next) {
  try {
    const result = await taskService.listProjectTasksCalendar(Number(req.params.projectId), req.query, req.user);
    return ok(res, result, "Calendar tasks fetched");
  } catch (err) {
    return next(err);
  }
}

async function getTask(req, res, next) {
  try {
    const result = await taskService.getTask(Number(req.params.id), req.user);
    return ok(res, result, "Task fetched");
  } catch (err) {
    return next(err);
  }
}

async function updateTask(req, res, next) {
  try {
    const before = await taskService.getTask(Number(req.params.id), req.user);
    const result = await taskService.updateTask(Number(req.params.id), req.body, req.user);
    const action = Object.prototype.hasOwnProperty.call(req.body, "status") && before.status !== result.status
      ? "status_changed"
      : "updated";
    setActivityContext(res, { entity_type: "task", entity_id: result.id, action, changes: { before, after: result } });
    return ok(res, result, "Task updated");
  } catch (err) {
    return next(err);
  }
}

async function deleteTask(req, res, next) {
  try {
    const before = await taskRepository.findById(Number(req.params.id));
    const result = await taskService.deleteTask(Number(req.params.id), req.user);
    setActivityContext(res, { entity_type: "task", entity_id: Number(req.params.id), action: "deleted", changes: { before, after: null } });
    return ok(res, result, "Task deleted");
  } catch (err) {
    return next(err);
  }
}

async function createSubtask(req, res, next) {
  try {
    const result = await taskService.createSubtask(Number(req.params.id), req.body, req.user);
    setActivityContext(res, { entity_type: "task", entity_id: Number(req.params.id), action: "updated", changes: { subtask_id: result.id, event: "subtask_created" } });
    return ok(res, result, "Subtask created", 201);
  } catch (err) {
    return next(err);
  }
}

async function updateSubtask(req, res, next) {
  try {
    const result = await taskService.updateSubtask(Number(req.params.id), req.body, req.user);
    setActivityContext(res, { entity_type: "task", entity_id: result.task_id || Number(req.params.id), action: "updated", changes: { subtask_id: Number(req.params.id), ...req.body } });
    return ok(res, result, "Subtask updated");
  } catch (err) {
    return next(err);
  }
}

async function deleteSubtask(req, res, next) {
  try {
    const result = await taskService.deleteSubtask(Number(req.params.id), req.user);
    setActivityContext(res, { entity_type: "task", entity_id: Number(req.params.id), action: "updated", changes: { subtask_id: Number(req.params.id), deleted: true } });
    return ok(res, result, "Subtask deleted");
  } catch (err) {
    return next(err);
  }
}

async function assignTask(req, res, next) {
  try {
    const before = await taskRepository.listAssigneeUserIds(Number(req.params.id));
    const result = await taskService.assignTask(Number(req.params.id), req.body.user_id, req.user);
    const after = await taskRepository.listAssigneeUserIds(Number(req.params.id));
    setActivityContext(res, {
      entity_type: "task",
      entity_id: Number(req.params.id),
      action: "assigned",
      changes: { before: { assignee_user_ids: before }, after: { assignee_user_ids: after } }
    });
    return ok(res, result, "Task assignment created", 201);
  } catch (err) {
    return next(err);
  }
}

async function unassignTask(req, res, next) {
  try {
    const before = await taskRepository.listAssigneeUserIds(Number(req.params.id));
    const result = await taskService.unassignTask(Number(req.params.id), Number(req.params.userId), req.user);
    const after = await taskRepository.listAssigneeUserIds(Number(req.params.id));
    setActivityContext(res, {
      entity_type: "task",
      entity_id: Number(req.params.id),
      action: "unassigned",
      changes: { before: { assignee_user_ids: before }, after: { assignee_user_ids: after } }
    });
    return ok(res, result, "Task assignment removed");
  } catch (err) {
    return next(err);
  }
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
