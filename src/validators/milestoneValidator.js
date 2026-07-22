const Joi = require("joi");

const createMilestoneSchema = Joi.object({
  name: Joi.string().min(2).max(140).required(),
  description: Joi.string().allow("", null),
  due_date: Joi.date().iso().required()
});

const updateMilestoneSchema = Joi.object({
  name: Joi.string().min(2).max(140),
  description: Joi.string().allow("", null),
  due_date: Joi.date().iso(),
  status: Joi.string().valid("pending", "achieved", "missed")
}).min(1);

module.exports = {
  createMilestoneSchema,
  updateMilestoneSchema
};
