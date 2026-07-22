const Joi = require("joi");

const assignRoleSchema = Joi.object({
  role_id: Joi.number().integer().positive().required()
});

module.exports = {
  assignRoleSchema
};
