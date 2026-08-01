'use strict';

/**
 * Centralized application constants.
 * No hardcoded values should exist outside this file.
 */
const CONSTANTS = {
  // Event types
  EVENT_TYPES: {
    PRODUCT_CREATED: 'ProductCreated',
    PRODUCT_UPDATED: 'ProductUpdated',
    PRODUCT_DELETED: 'ProductDeleted',
  },

  // Allowed event types array
  ALLOWED_EVENT_TYPES: ['ProductCreated', 'ProductUpdated', 'ProductDeleted'],

  // HTTP status codes
  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    NOT_FOUND: 404,
    TOO_MANY_REQUESTS: 429,
    INTERNAL_SERVER_ERROR: 500,
    SERVICE_UNAVAILABLE: 503,
  },

  // Response messages
  MESSAGES: {
    EVENT_PUBLISHED: 'Event published successfully',
    INVALID_EVENT_TYPE: 'Invalid event type',
    VALIDATION_ERROR: 'Validation error',
    RABBITMQ_UNAVAILABLE: 'Message broker is unavailable',
    HEALTH_OK: 'Service is healthy',
    HEALTH_DEGRADED: 'Service is degraded',
    NOT_FOUND: 'Resource not found',
    RATE_LIMIT_EXCEEDED: 'Too many requests, please try again later',
  },

  // Service info
  SERVICE_NAME: 'producer-service',
  API_PREFIX: '/api',
};

module.exports = CONSTANTS;
