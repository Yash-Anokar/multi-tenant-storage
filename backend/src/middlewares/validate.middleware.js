const Joi = require('joi');
const ApiError = require('../utils/apiError');

const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const details = error.details.map((item) => item.message);
    return next(new ApiError(400, 'Validation failed', details));
  }

  req.body = value;
  return next();
};

const validateQuery = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.query, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const details = error.details.map((item) => item.message);
    return next(new ApiError(400, 'Query validation failed', details));
  }

  req.query = value;
  return next();
};

module.exports = { validate, validateQuery };
