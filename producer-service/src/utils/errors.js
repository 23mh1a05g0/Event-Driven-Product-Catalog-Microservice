'use strict';

const { HTTP_STATUS } = require('../config/constants');

/**
 * Custom error classes following enterprise error handling patterns.
 * Each error class carries an HTTP status code and operational flag.
 */

class AppError extends Error {
  constructor(message, statusCode, isOperational = true) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

class ValidationError extends AppError {
  constructor(message, details = []) {
    super(message, HTTP_STATUS.BAD_REQUEST);
    this.details = details;
  }
}

class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, HTTP_STATUS.NOT_FOUND);
  }
}

class RabbitMQError extends AppError {
  constructor(message = 'Message broker error') {
    super(message, HTTP_STATUS.SERVICE_UNAVAILABLE);
  }
}

class DatabaseError extends AppError {
  constructor(message = 'Database error') {
    super(message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}

class TimeoutError extends AppError {
  constructor(message = 'Operation timed out') {
    super(message, HTTP_STATUS.SERVICE_UNAVAILABLE);
  }
}

module.exports = {
  AppError,
  ValidationError,
  NotFoundError,
  RabbitMQError,
  DatabaseError,
  TimeoutError,
};
