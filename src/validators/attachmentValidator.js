const Joi = require("joi");

const createAttachmentSchema = Joi.object({
  task_id: Joi.number().integer().positive().allow(null),
  comment_id: Joi.number().integer().positive().allow(null)
})
  .custom((value, helpers) => {
    if (!value.task_id && !value.comment_id) {
      return helpers.error("any.invalid");
    }
    return value;
  })
  .messages({
    "any.invalid": "Either task_id or comment_id is required"
  });

module.exports = {
  createAttachmentSchema
};
