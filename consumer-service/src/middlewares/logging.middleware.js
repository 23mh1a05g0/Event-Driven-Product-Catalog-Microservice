'use strict';

const logger = require('../utils/logger');

const loggingMiddleware = (req, res, next) => {
  const start = Date.now();

  logger.info('Incoming request', {
    correlationId: req.id,
    method: req.method,
    path: req.originalUrl,
    ip: req.ip,
  });

  res.on('finish', () => {
    const duration = Date.now() - start;
    const level = res.statusCode >= 400 ? 'warn' : 'info';

    logger[level]('Request completed', {
      correlationId: req.id,
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
    });
  });

  next();
};

module.exports = loggingMiddleware;
