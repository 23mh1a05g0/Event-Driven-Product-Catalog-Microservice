'use strict';

const { v4: uuidv4 } = require('uuid');

/**
 * Request ID / Correlation ID middleware.
 * Assigns a unique ID to every incoming request for end-to-end tracing.
 * Respects an existing X-Request-ID header if provided by the caller.
 */
const requestIdMiddleware = (req, res, next) => {
  const requestId = req.headers['x-request-id'] || uuidv4();
  req.id = requestId;
  res.setHeader('X-Request-ID', requestId);
  next();
};

module.exports = requestIdMiddleware;
