const Joi = require('joi');

// Validation middleware factory
const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));

      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }

    next();
  };
};

// Auth validation schemas
const registerSchema = Joi.object({
  name: Joi.string().min(2).max(50).required().messages({
    'string.empty': 'Name is required',
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name cannot exceed 50 characters',
  }),
  email: Joi.string().email().required().messages({
    'string.empty': 'Email is required',
    'string.email': 'Please provide a valid email',
  }),
  password: Joi.string().min(6).required().messages({
    'string.empty': 'Password is required',
    'string.min': 'Password must be at least 6 characters',
  }),
  role: Joi.string().valid('developer', 'manager', 'admin').optional(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

// Project validation schemas
const createProjectSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  key: Joi.string()
    .min(2)
    .max(10)
    .uppercase()
    .pattern(/^[A-Z]{2,10}$/)
    .required()
    .messages({
      'string.pattern.base': 'Project key must be 2-10 uppercase letters',
    }),
  description: Joi.string().max(500).allow('').optional(),
  members: Joi.array()
    .items(
      Joi.object({
        userId: Joi.string().required(),
        role: Joi.string().valid('developer', 'manager', 'admin').required(),
      })
    )
    .optional(),
});

const updateProjectSchema = Joi.object({
  name: Joi.string().min(2).max(100).optional(),
  description: Joi.string().max(500).allow('').optional(),
  members: Joi.array()
    .items(
      Joi.object({
        userId: Joi.string().required(),
        role: Joi.string().valid('developer', 'manager', 'admin').required(),
      })
    )
    .optional(),
});

// Task validation schemas
const createTaskSchema = Joi.object({
  title: Joi.string().min(1).max(200).required(),
  description: Joi.string().max(5000).allow('').optional(),
  assignee: Joi.string().allow(null).optional(),
  priority: Joi.string().valid('low', 'medium', 'high', 'critical').optional(),
  labels: Joi.array().items(Joi.string()).optional(),
  subtasks: Joi.array()
    .items(
      Joi.object({
        title: Joi.string().required(),
        completed: Joi.boolean().optional(),
      })
    )
    .optional(),
  dueDate: Joi.date().allow(null).optional(),
  estimatedHours: Joi.number().min(0).allow(null).optional(),
  actualHours: Joi.number().min(0).allow(null).optional(),
  sharedWith: Joi.array().items(Joi.string()).optional(),
});

const updateTaskSchema = Joi.object({
  title: Joi.string().min(1).max(200).optional(),
  description: Joi.string().max(5000).allow('').optional(),
  assignee: Joi.string().allow(null).optional(),
  status: Joi.string().valid('todo', 'inprogress', 'review', 'done').optional(),
  priority: Joi.string().valid('low', 'medium', 'high', 'critical').optional(),
  labels: Joi.array().items(Joi.string()).optional(),
  order: Joi.number().optional(),
  subtasks: Joi.array()
    .items(
      Joi.object({
        _id: Joi.string().optional(),
        title: Joi.string().required(),
        completed: Joi.boolean().optional(),
      })
    )
    .optional(),
  dueDate: Joi.date().allow(null).optional(),
  estimatedHours: Joi.number().min(0).allow(null).optional(),
  actualHours: Joi.number().min(0).allow(null).optional(),
  sharedWith: Joi.array().items(Joi.string()).optional(),
});

// Comment validation schema
const createCommentSchema = Joi.object({
  text: Joi.string().min(1).max(2000).required(),
});

module.exports = {
  validate,
  registerSchema,
  loginSchema,
  createProjectSchema,
  updateProjectSchema,
  createTaskSchema,
  updateTaskSchema,
  createCommentSchema,
};
