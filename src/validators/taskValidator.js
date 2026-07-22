const Joi = require("joi");

const createTaskSchema = Joi.object({
  title: Joi.string().min(2).max(200).required(),
  description: Joi.string().allow("", null),
  type: Joi.string().valid("task", "bug", "feature", "story", "epic").default("task"),
  status: Joi.string().valid("todo", "in_progress", "done").default("todo"),
  priority: Joi.string().valid("low", "medium", "high", "urgent").default("medium"),
  due_date: Joi.date().iso().allow(null),
  story_points: Joi.number().integer().min(0).allow(null),
  position: Joi.number().integer().min(0).default(0)
});

const updateTaskSchema = Joi.object({
  title: Joi.string().min(2).max(200),
  description: Joi.string().allow("", null),
  type: Joi.string().valid("task", "bug", "feature", "story", "epic"),
  status: Joi.string().valid("todo", "in_progress", "done"),
  priority: Joi.string().valid("low", "medium", "high", "urgent"),
  due_date: Joi.date().iso().allow(null),
  story_points: Joi.number().integer().min(0).allow(null),
  position: Joi.number().integer().min(0)
}).min(1);

const createSubtaskSchema = Joi.object({
  title: Joi.string().min(2).max(200).required(),
  is_done: Joi.boolean().default(false)
});

const updateSubtaskSchema = Joi.object({
  title: Joi.string().min(2).max(200),
  is_done: Joi.boolean()
}).min(1);

const assignTaskSchema = Joi.object({
  user_id: Joi.number().integer().positive().required()
});

module.exports = {
  createTaskSchema,
  updateTaskSchema,
  createSubtaskSchema,
  updateSubtaskSchema,
  assignTaskSchema
};
