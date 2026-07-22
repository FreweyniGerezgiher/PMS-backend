const Joi = require("joi");

const createRoleSchema = Joi.object({
  name: Joi.string().min(2).max(100).required()
});

const updateRoleSchema = Joi.object({
  name: Joi.string().min(2).max(100).required()
});

const setRolePermissionsSchema = Joi.object({
  permission_keys: Joi.array().items(Joi.string().min(2).max(100)).min(0).required()
});

module.exports = {
  createRoleSchema,
  updateRoleSchema,
  setRolePermissionsSchema
};
