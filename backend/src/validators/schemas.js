const Joi = require('joi');
const { STORAGE_TIERS } = require('../constants/billing');

const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required().messages({
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name must not exceed 120 characters',
    'any.required': 'Name is required'
  }),
  email: Joi.string().email().trim().lowercase().required().messages({
    'string.email': 'A valid email address is required',
    'any.required': 'Email is required'
  }),
  password: Joi.string().min(8).max(128).required().messages({
    'string.min': 'Password must be at least 8 characters long',
    'string.max': 'Password must not exceed 128 characters',
    'any.required': 'Password is required'
  })
});

const loginSchema = Joi.object({
  email: Joi.string().email().trim().lowercase().required().messages({
    'string.email': 'A valid email address is required',
    'any.required': 'Email is required'
  }),
  password: Joi.string().required().messages({
    'any.required': 'Password is required'
  })
});

const uploadQuerySchema = Joi.object({
  tier: Joi.string()
    .valid(...Object.keys(STORAGE_TIERS))
    .default('hot')
    .messages({ 'any.only': `Storage tier must be one of: ${Object.keys(STORAGE_TIERS).join(', ')}` })
});

const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(50)
});

module.exports = {
  loginSchema,
  paginationSchema,
  registerSchema,
  uploadQuerySchema
};
