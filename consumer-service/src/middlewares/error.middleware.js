'use strict';

const logger = require('../utils/logger');
const { AppError } = require('../utils/errors');
const { sendError } = require('../utils/response');
const { HTTP_STATUS } = require('../config/constants');

const errorMiddleware = (err, req, res, _next) => {
  const correlationId = req.id || 'unknown';
  const statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const message = err.message || 'An unexpected error occurred';

  logger.error('Request error', {
    correlationId,
    error: message,
    statusCode,
    stack: err.stack,
    path: req.originalUrl,
    method: req.method,
    isOperational: err instanceof AppError ? err.isOperational : false,
  });

  const errors = err.details || null;
  return sendError(res, statusCode, message, errors);
};

module.exports = errorMiddleware;
