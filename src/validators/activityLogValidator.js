const Joi = require("joi");

const createActivityLogSchema = Joi.object({
  user_id: Joi.number().integer().positive().required(),
  entity_type: Joi.string().min(2).max(80).required(),
  entity_id: Joi.number().integer().positive().required(),
  action: Joi.string().min(2).max(80).required(),
  changes: Joi.object().default({}),
  ip_address: Joi.string().max(64).allow("", null)
});

module.exports = {
  createActivityLogSchema
};
