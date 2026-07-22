const Joi = require("joi");

const createUserSchema = Joi.object({
  name: Joi.string().min(2).max(120).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role_id: Joi.number().integer().positive().required(),
  status: Joi.string().valid("active", "inactive").default("active")
});

const updateUserSchema = Joi.object({
  name: Joi.string().min(2).max(120),
  email: Joi.string().email(),
  password: Joi.string().min(6),
  status: Joi.string().valid("active", "inactive")
}).min(1);

const updateProfileSchema = Joi.object({
  name: Joi.string().min(2).max(120),
  email: Joi.string().email(),
  password: Joi.string().min(6)
}).min(1);

const assignRoleSchema = Joi.object({
  role_id: Joi.number().integer().positive().required()
});

module.exports = {
  createUserSchema,
  updateUserSchema,
  updateProfileSchema,
  assignRoleSchema
};
