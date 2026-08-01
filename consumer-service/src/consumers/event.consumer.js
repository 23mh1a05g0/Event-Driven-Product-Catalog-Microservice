'use strict';

const { startConsumer, getConsumerMetrics } = require('../rabbitmq/consumer');
const logger = require('../utils/logger');

/**
 * Event Consumer module.
 * Wraps the RabbitMQ consumer for initialization from the server.
 */
const initializeConsumer = async () => {
  try {
    await startConsumer();
    logger.info('Event consumer initialized and listening');
  } catch (error) {
    logger.error('Failed to initialize event consumer', { error: error.message });
    throw error;
  }
};

module.exports = { initializeConsumer, getConsumerMetrics };
