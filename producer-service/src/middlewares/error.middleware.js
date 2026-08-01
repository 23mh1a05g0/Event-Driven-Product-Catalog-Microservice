'use strict';

const logger = require('../utils/logger');
const { AppError } = require('../utils/errors');
const { sendError } = require('../utils/response');
const { HTTP_STATUS } = require('../config/constants');

/**
 * Global exception handling middleware.
 * Catches all errors, logs them, and returns a standardized response.
 */
const errorMiddleware = (err, req, res, _next) => {
  const correlationId = req.id || 'unknown';

  /* Default to 500 for unexpected errors */
  const statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const message = err.message || 'An unexpected error occurred';

  /* Log error with correlation ID */
  logger.error('Request error', {
    correlationId,
    error: message,
    statusCode,
    stack: err.stack,
    path: req.originalUrl,
    method: req.method,
    isOperational: err instanceof AppError ? err.isOperational : false,
  });

  /* Build error response */
  const errors = err.details || null;

  return sendError(res, statusCode, message, errors);
};

module.exports = errorMiddleware;
