const fs = require("fs");
const path = require("path");
const attachmentRepository = require("../repositories/attachmentRepository");
const taskRepository = require("../repositories/taskRepository");
const commentRepository = require("../repositories/commentRepository");
const env = require("../config/env");
const { assertPermission } = require("./rbacService");
const { assertProjectReadAccess, assertProjectContributorAccess } = require("./projectService");
const { NotFoundError, ValidationError } = require("../utils/errors");

async function getAttachmentProjectId(attachment) {
  if (attachment.task_id) {
    const task = await taskRepository.findById(attachment.task_id);
    return task?.project_id || null;
  }

  if (attachment.comment_id) {
    const comment = await commentRepository.findById(attachment.comment_id);
    if (!comment || comment.is_deleted) {
      return null;
    }
    const task = await taskRepository.findById(comment.task_id);
    return task?.project_id || null;
  }

  return null;
}

async function createAttachment(payload, file, actor) {
  await assertPermission(actor, "attachment.upload");

  if (!file) {
    throw new ValidationError("Attachment file is required");
  }

  if (payload.task_id) {
    const task = await taskRepository.findById(payload.task_id);
    if (!task) {
      throw new NotFoundError("Task not found");
    }

    await assertProjectContributorAccess(task.project_id, actor);
  }

  if (payload.comment_id) {
    const comment = await commentRepository.findById(payload.comment_id);
    if (!comment || comment.is_deleted) {
      throw new NotFoundError("Comment not found");
    }

    const task = await taskRepository.findById(comment.task_id);
    if (!task) {
      throw new NotFoundError("Task not found");
    }
    await assertProjectContributorAccess(task.project_id, actor);
  }

  return attachmentRepository.create({
    task_id: payload.task_id || null,
    comment_id: payload.comment_id || null,
    file_name: file.originalname,
    file_url: `/uploads/${file.filename}`,
    file_size: file.size,
    mime_type: file.mimetype,
    uploaded_by: actor.id
  });
}

async function getAttachment(id, actor) {
  await assertPermission(actor, "attachment.view");

  const attachment = await attachmentRepository.findById(id);
  if (!attachment) {
    throw new NotFoundError("Attachment not found");
  }

  const projectId = await getAttachmentProjectId(attachment);
  if (!projectId) {
    throw new NotFoundError("Attachment not found");
  }
  await assertProjectReadAccess(projectId, actor);

  return attachment;
}

async function deleteAttachment(id, actor) {
  await assertPermission(actor, "attachment.delete");

  const attachment = await attachmentRepository.findById(id);
  if (!attachment) {
    throw new NotFoundError("Attachment not found");
  }

  const projectId = await getAttachmentProjectId(attachment);
  if (!projectId) {
    throw new NotFoundError("Attachment not found");
  }
  await assertProjectContributorAccess(projectId, actor);

  const filePath = path.resolve(env.uploadDir, path.basename(attachment.file_url));
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }

  await attachmentRepository.deleteById(id);
  return { deleted: true };
}

module.exports = {
  createAttachment,
  getAttachment,
  deleteAttachment
};
