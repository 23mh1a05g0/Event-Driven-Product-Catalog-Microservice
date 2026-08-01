'use strict';

const winston = require('winston');
const path = require('path');
const config = require('../config');
const { SERVICE_NAME } = require('../config/constants');

/**
 * Structured Winston logger with console and file transports.
 * Follows structured logging best practices with JSON format in production.
 */

const logDir = path.resolve(config.logging.dir);

/* Custom format for development readability */
const devFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
    return `[${timestamp}] [${level}] ${message}${metaStr}`;
  })
);

/* JSON format for production — machine-parseable structured logs */
const prodFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DDTHH:mm:ss.sssZ' }),
  winston.format.json()
);

const logger = winston.createLogger({
  level: config.logging.level,
  defaultMeta: { service: SERVICE_NAME },
  format: config.env === 'production' ? prodFormat : devFormat,
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    new winston.transports.File({
      filename: path.join(logDir, 'combined.log'),
      maxsize: 5242880,
      maxFiles: 5,
    }),
  ],
  /* Do not exit on uncaught exceptions — let the graceful shutdown handler manage it */
  exitOnError: false,
});

module.exports = logger;
