const Joi = require("joi");

const createLabelSchema = Joi.object({
  project_id: Joi.number().integer().positive().required(),
  name: Joi.string().min(1).max(80).required(),
  color_hex: Joi.string().pattern(/^#([A-Fa-f0-9]{6})$/).required()
});

const updateLabelSchema = Joi.object({
  name: Joi.string().min(1).max(80),
  color_hex: Joi.string().pattern(/^#([A-Fa-f0-9]{6})$/)
}).min(1);

module.exports = {
  createLabelSchema,
  updateLabelSchema
};
