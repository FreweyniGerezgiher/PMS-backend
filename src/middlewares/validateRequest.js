const { ValidationError } = require("../utils/errors");

function validateRequest(schema) {
  return (req, _res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) {
      return next(new ValidationError(error.details.map((d) => d.message).join(", ")));
    }
    req.body = value;
    return next();
  };
}

module.exports = validateRequest;
