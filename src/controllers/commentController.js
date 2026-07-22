const commentService = require("../services/commentService");
const commentRepository = require("../repositories/commentRepository");
const { ok } = require("../utils/response");
const { setActivityContext } = require("../utils/activityContext");

async function createComment(req, res, next) {
  try {
    const result = await commentService.createComment(Number(req.params.taskId), req.body, req.user);
    setActivityContext(res, { entity_type: "comment", entity_id: result.id, action: "created", changes: { before: null, after: result } });
    return ok(res, result, "Comment created", 201);
  } catch (err) {
    return next(err);
  }
}

async function listComments(req, res, next) {
  try {
    const result = await commentService.listComments(Number(req.params.taskId), req.query, req.user);
    return ok(res, result, "Comments fetched");
  } catch (err) {
    return next(err);
  }
}

async function updateComment(req, res, next) {
  try {
    const before = await commentRepository.findById(Number(req.params.id));
    const result = await commentService.updateComment(Number(req.params.id), req.body, req.user);
    setActivityContext(res, { entity_type: "comment", entity_id: result.id, action: "updated", changes: { before, after: result } });
    return ok(res, result, "Comment updated");
  } catch (err) {
    return next(err);
  }
}

async function deleteComment(req, res, next) {
  try {
    const before = await commentRepository.findById(Number(req.params.id));
    const result = await commentService.deleteComment(Number(req.params.id), req.user);
    setActivityContext(res, { entity_type: "comment", entity_id: Number(req.params.id), action: "deleted", changes: { before, after: result } });
    return ok(res, result, "Comment deleted");
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createComment,
  listComments,
  updateComment,
  deleteComment
};
