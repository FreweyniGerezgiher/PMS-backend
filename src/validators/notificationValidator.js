const Joi = require("joi");

const createNotificationSchema = Joi.object({
  user_id: Joi.number().integer().positive().required(),
  type: Joi.string().min(2).max(80).required(),
  title: Joi.string().min(2).max(180).required(),
  body: Joi.string().allow("", null),
  data: Joi.object().default({})
});

module.exports = {
  createNotificationSchema
};
