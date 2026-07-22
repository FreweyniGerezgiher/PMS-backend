const commentRepository = require("../repositories/commentRepository");
const taskRepository = require("../repositories/taskRepository");
const projectRepository = require("../repositories/projectRepository");
const userRepository = require("../repositories/userRepository");
const { assertPermission } = require("./rbacService");
const { assertProjectReadAccess, assertProjectContributorAccess } = require("./projectService");
const { notifyMany } = require("./notificationService");
const { NotFoundError, ForbiddenError } = require("../utils/errors");
const { getPagination, buildMeta } = require("../utils/pagination");

function normalizeHandle(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/^@/, "")
    .replace(/\s+/g, "");
}

async function createComment(taskId, payload, actor) {
  await assertPermission(actor, "comment.create");

  const task = await taskRepository.findById(taskId);
  if (!task) {
    throw new NotFoundError("Task not found");
  }

  await assertProjectContributorAccess(task.project_id, actor);

  const comment = await commentRepository.create({
    task_id: taskId,
    user_id: actor.id,
    content: payload.content,
    parent_comment_id: payload.parent_comment_id || null
  });

  const mentionMatches = payload.content.match(/@(\w+)/g) || [];
  const memberUserIds = await projectRepository.listMemberUserIds(task.project_id);
  const recipientIds = memberUserIds.filter((id) => id !== actor.id);

  await notifyMany(recipientIds, "comment_posted", "New comment", `New comment on task ${task.title}`, {
    task_id: task.id,
    project_id: task.project_id,
    mentions: mentionMatches
  });

  if (mentionMatches.length > 0) {
    const members = await userRepository.listByIds(memberUserIds);
    const handlesToUserId = new Map();
    for (const m of members) {
      const emailLocal = String(m.email || "").split("@")[0];
      handlesToUserId.set(normalizeHandle(emailLocal), m.id);
      handlesToUserId.set(normalizeHandle(m.name), m.id);
      handlesToUserId.set(normalizeHandle(String(m.name || "").split(" ")[0]), m.id);
    }

    const mentionedIds = [...new Set(
      mentionMatches
        .map(normalizeHandle)
        .map((h) => handlesToUserId.get(h))
        .filter((id) => id && id !== actor.id)
    )];

    await notifyMany(mentionedIds, "mention", "You were mentioned", `You were mentioned on task ${task.title}`, {
      task_id: task.id,
      project_id: task.project_id,
      comment_id: comment.id,
      mentions: mentionMatches
    });
  }

  return comment;
}

async function listComments(taskId, query, actor) {
  await assertPermission(actor, "comment.view");

  const task = await taskRepository.findById(taskId);
  if (!task) {
    throw new NotFoundError("Task not found");
  }

  await assertProjectReadAccess(task.project_id, actor);

  const { page, limit, offset } = getPagination(query);
  const data = await commentRepository.listByTask(taskId, { limit, offset });
  const total = await commentRepository.countByTask(taskId);

  return {
    data,
    meta: buildMeta(page, limit, total)
  };
}

async function getCommentById(commentId, actor) {
  await assertPermission(actor, "comment.view");

  const comment = await commentRepository.findById(commentId);
  if (!comment || comment.is_deleted) {
    throw new NotFoundError("Comment not found");
  }

  const task = await taskRepository.findById(comment.task_id);
  if (!task) {
    throw new NotFoundError("Task not found");
  }
  await assertProjectReadAccess(task.project_id, actor);
  return comment;
}

async function updateComment(commentId, payload, actor) {
  await assertPermission(actor, "comment.edit");

  const comment = await commentRepository.findById(commentId);
  if (!comment || comment.is_deleted) {
    throw new NotFoundError("Comment not found");
  }

  const task = await taskRepository.findById(comment.task_id);
  if (!task) {
    throw new NotFoundError("Task not found");
  }
  await assertProjectReadAccess(task.project_id, actor);

  if (comment.user_id !== actor.id && actor.role !== "admin") {
    throw new ForbiddenError("Cannot edit this comment");
  }

  return commentRepository.updateById(commentId, {
    content: payload.content,
    is_edited: true
  });
}

async function deleteComment(commentId, actor) {
  await assertPermission(actor, "comment.delete");

  const comment = await commentRepository.findById(commentId);
  if (!comment || comment.is_deleted) {
    throw new NotFoundError("Comment not found");
  }

  const task = await taskRepository.findById(comment.task_id);
  if (!task) {
    throw new NotFoundError("Task not found");
  }
  await assertProjectReadAccess(task.project_id, actor);

  if (comment.user_id !== actor.id && actor.role !== "admin") {
    throw new ForbiddenError("Cannot delete this comment");
  }

  return commentRepository.softDeleteById(commentId);
}

module.exports = {
  createComment,
  listComments,
  getCommentById,
  updateComment,
  deleteComment
};
