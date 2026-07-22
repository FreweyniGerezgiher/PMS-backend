const attachmentService = require("../services/attachmentService");
const attachmentRepository = require("../repositories/attachmentRepository");
const { ok } = require("../utils/response");
const { setActivityContext } = require("../utils/activityContext");

async function createAttachment(req, res, next) {
  try {
    const result = await attachmentService.createAttachment(req.body, req.file, req.user);
    setActivityContext(res, { entity_type: "attachment", entity_id: result.id, action: "created", changes: { before: null, after: result } });
    return ok(res, result, "Attachment uploaded", 201);
  } catch (err) {
    return next(err);
  }
}

async function getAttachment(req, res, next) {
  try {
    const result = await attachmentService.getAttachment(Number(req.params.id), req.user);
    return ok(res, result, "Attachment fetched");
  } catch (err) {
    return next(err);
  }
}

async function deleteAttachment(req, res, next) {
  try {
    const before = await attachmentRepository.findById(Number(req.params.id));
    const result = await attachmentService.deleteAttachment(Number(req.params.id), req.user);
    setActivityContext(res, { entity_type: "attachment", entity_id: Number(req.params.id), action: "deleted", changes: { before, after: null } });
    return ok(res, result, "Attachment deleted");
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createAttachment,
  getAttachment,
  deleteAttachment
};
