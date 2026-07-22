const Joi = require("joi");

const dateRangeSchema = Joi.object({
  start_date: Joi.date().iso().allow(null),
  end_date: Joi.date().iso().allow(null)
});

module.exports = {
  dateRangeSchema
};
