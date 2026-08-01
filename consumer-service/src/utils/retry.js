'use strict';

const logger = require('./logger');

/**
 * Retry utility with exponential backoff.
 * Used for transient failures (database timeout, network errors).
 *
 * @param {Function} fn - Async function to retry.
 * @param {Object} options - Retry configuration.
 * @param {number} options.attempts - Max number of attempts.
 * @param {number} options.baseDelay - Base delay in ms.
 * @param {number} options.maxDelay - Maximum delay in ms.
 * @param {string} options.operationName - Name for logging.
 * @returns {Promise<*>} Result of the function.
 */
const retry = async (fn, options = {}) => {
  const {
    attempts = 3,
    baseDelay = 1000,
    maxDelay = 10000,
    operationName = 'operation',
  } = options;

  let lastError;

  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt === attempts) {
        logger.error(`Retry exhausted for "${operationName}"`, {
          attempt,
          maxAttempts: attempts,
          error: error.message,
        });
        break;
      }

      /* Exponential backoff with jitter */
      const delay = Math.min(baseDelay * Math.pow(2, attempt - 1), maxDelay);
      const jitter = Math.floor(Math.random() * delay * 0.2);
      const totalDelay = delay + jitter;

      logger.warn(`Retrying "${operationName}" in ${totalDelay}ms`, {
        attempt,
        maxAttempts: attempts,
        error: error.message,
      });

      await new Promise((resolve) => setTimeout(resolve, totalDelay));
    }
  }

  throw lastError;
};

module.exports = { retry };
