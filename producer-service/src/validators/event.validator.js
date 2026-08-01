'use strict';

const Joi = require('joi');
const { ALLOWED_EVENT_TYPES, EVENT_TYPES } = require('../config/constants');

/**
 * Joi validation schemas for product lifecycle events.
 * Provides per-event-type payload validation with clear error messages.
 */

/* Payload schema for ProductCreated — all fields required */
const createPayloadSchema = Joi.object({
  name: Joi.string().min(1).max(255).required().messages({
    'string.empty': 'Product name is required',
    'string.max': 'Product name cannot exceed 255 characters',
    'any.required': 'Product name is required',
  }),
  description: Joi.string().allow('').max(5000).optional().messages({
    'string.max': 'Description cannot exceed 5000 characters',
  }),
  price: Joi.number().positive().precision(2).required().messages({
    'number.positive': 'Price must be a positive number',
    'any.required': 'Price is required',
  }),
  stock: Joi.number().integer().min(0).required().messages({
    'number.min': 'Stock cannot be negative',
    'any.required': 'Stock is required',
  }),
}).required();

/* Payload schema for ProductUpdated — at least one field */
const updatePayloadSchema = Joi.object({
  name: Joi.string().min(1).max(255).optional(),
  description: Joi.string().allow('').max(5000).optional(),
  price: Joi.number().positive().precision(2).optional(),
  stock: Joi.number().integer().min(0).optional(),
}).min(1).required().messages({
  'object.min': 'At least one field must be provided for update',
});

/* Payload schema for ProductDeleted — empty object allowed */
const deletePayloadSchema = Joi.object({}).optional();

/* Map event types to their respective payload schemas */
const payloadSchemas = {
  [EVENT_TYPES.PRODUCT_CREATED]: createPayloadSchema,
  [EVENT_TYPES.PRODUCT_UPDATED]: updatePayloadSchema,
  [EVENT_TYPES.PRODUCT_DELETED]: deletePayloadSchema,
};

/* Main event schema */
const eventSchema = Joi.object({
  event_type: Joi.string()
    .valid(...ALLOWED_EVENT_TYPES)
    .required()
    .messages({
      'any.only': `Invalid event type. Allowed: ${ALLOWED_EVENT_TYPES.join(', ')}`,
      'any.required': 'Event type is required',
    }),
  product_id: Joi.string().min(1).max(50).required().messages({
    'string.empty': 'Product ID is required',
    'any.required': 'Product ID is required',
  }),
  payload: Joi.object().required().messages({
    'any.required': 'Payload is required',
  }),
});

/**
 * Validates the incoming event request body.
 * Performs two-pass validation: structure first, then event-type-specific payload.
 *
 * @param {Object} body - The request body to validate.
 * @returns {{ error: Object|null, value: Object }} Validation result.
 */
const validateEvent = (body) => {
  /* Pass 1: validate top-level structure */
  const { error: structureError, value } = eventSchema.validate(body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (structureError) {
    return { error: structureError, value: null };
  }

  /* Pass 2: validate payload based on event type */
  const payloadSchema = payloadSchemas[value.event_type];
  if (payloadSchema) {
    const { error: payloadError, value: validPayload } = payloadSchema.validate(
      value.payload,
      { abortEarly: false, stripUnknown: true }
    );

    if (payloadError) {
      return { error: payloadError, value: null };
    }

    value.payload = validPayload;
  }

  return { error: null, value };
};

module.exports = { validateEvent, eventSchema, payloadSchemas };
