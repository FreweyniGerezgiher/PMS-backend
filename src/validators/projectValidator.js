const Joi = require("joi");

const createProjectSchema = Joi.object({
  name: Joi.string().min(2).max(160).required(),
  description: Joi.string().allow("", null),
  status: Joi.string().valid("active", "on_hold", "completed", "archived").default("active")
});

const updateProjectSchema = Joi.object({
  name: Joi.string().min(2).max(160),
  description: Joi.string().allow("", null),
  status: Joi.string().valid("active", "on_hold", "completed", "archived")
}).min(1);

const addProjectMemberSchema = Joi.object({
  user_id: Joi.number().integer().positive().required(),
  member_role: Joi.string().valid("project_manager", "developer", "viewer").default("developer")
});

module.exports = {
  createProjectSchema,
  updateProjectSchema,
  addProjectMemberSchema
};
