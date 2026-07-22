const Joi = require("joi");

const createCommentSchema = Joi.object({
  content: Joi.string().min(1).required(),
  parent_comment_id: Joi.number().integer().positive().allow(null)
});

const updateCommentSchema = Joi.object({
  content: Joi.string().min(1).required()
});

module.exports = {
  createCommentSchema,
  updateCommentSchema
};
