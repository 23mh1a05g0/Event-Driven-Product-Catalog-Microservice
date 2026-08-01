'use strict';

/**
 * Centralized constants for the Consumer Service.
 */
const CONSTANTS = {
  EVENT_TYPES: {
    PRODUCT_CREATED: 'ProductCreated',
    PRODUCT_UPDATED: 'ProductUpdated',
    PRODUCT_DELETED: 'ProductDeleted',
  },

  ALLOWED_EVENT_TYPES: ['ProductCreated', 'ProductUpdated', 'ProductDeleted'],

  PRODUCT_STATUS: {
    ACTIVE: 'active',
    DELETED: 'deleted',
  },

  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500,
    SERVICE_UNAVAILABLE: 503,
  },

  MESSAGES: {
    HEALTH_OK: 'Service is healthy',
    HEALTH_DEGRADED: 'Service is degraded',
    SEARCH_SUCCESS: 'Search results retrieved',
    NOT_FOUND: 'Resource not found',
    NO_RESULTS: 'No products found matching the query',
  },

  SERVICE_NAME: 'consumer-service',
  API_PREFIX: '/api',
};

module.exports = CONSTANTS;
