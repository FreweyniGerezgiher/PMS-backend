const Joi = require("joi");

const createTorSchema = Joi.object({
  title: Joi.string().min(3).max(200).required(),
  objectives: Joi.string().allow("", null),
  scope: Joi.string().allow("", null),
  deliverables: Joi.string().allow("", null),
  timeline: Joi.string().allow("", null),
  budget_estimate: Joi.number().min(0).allow(null)
});

const updateTorSchema = Joi.object({
  title: Joi.string().min(3).max(200),
  objectives: Joi.string().allow("", null),
  scope: Joi.string().allow("", null),
  deliverables: Joi.string().allow("", null),
  timeline: Joi.string().allow("", null),
  budget_estimate: Joi.number().min(0).allow(null)
}).min(1);

const transitionSchema = Joi.object({
  comment: Joi.string().max(1000).allow("", null)
});

module.exports = {
  createTorSchema,
  updateTorSchema,
  transitionSchema
};
