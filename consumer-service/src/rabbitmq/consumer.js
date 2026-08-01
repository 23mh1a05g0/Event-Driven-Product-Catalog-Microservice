'use strict';

const rabbitMQConnection = require('./connection');
const eventProcessorService = require('../services/event-processor.service');
const config = require('../config');
const logger = require('../utils/logger');

/**
 * RabbitMQ Consumer.
 * Continuously listens to the product queue and processes events.
 * ACKs only after both database and search index operations succeed.
 */

/* Metrics for monitoring */
const consumerMetrics = {
  messagesReceived: 0,
  messagesProcessed: 0,
  messagesFailed: 0,
  messagesDuplicate: 0,
  messagesDLQ: 0,
};

/**
 * Starts consuming messages from the product queue.
 */
const startConsumer = async () => {
  const channel = rabbitMQConnection.getChannel();

  if (!channel) {
    throw new Error('RabbitMQ channel is not available');
  }

  logger.info('Starting consumer — listening to queue', {
    queue: config.rabbitmq.queue,
    prefetch: config.rabbitmq.prefetch,
  });

  channel.consume(config.rabbitmq.queue, async (msg) => {
    if (!msg) {
      logger.warn('Received null message');
      return;
    }

    consumerMetrics.messagesReceived++;

    let event;
    try {
      /* Parse message content */
      event = JSON.parse(msg.content.toString());

      logger.info('Event received from queue', {
        eventId: event.event_id,
        eventType: event.event_type,
        productId: event.product_id,
      });

      /* Validate required fields */
      if (!event.event_id || !event.event_type || !event.product_id) {
        throw new Error('Invalid event structure — missing required fields');
      }

      /* Process the event */
      const wasProcessed = await eventProcessorService.processEvent(event);

      if (wasProcessed) {
        consumerMetrics.messagesProcessed++;
      } else {
        consumerMetrics.messagesDuplicate++;
      }

      /* ACK only after successful processing */
      channel.ack(msg);

      logger.info('Message ACKed', {
        eventId: event.event_id,
        wasProcessed,
      });

    } catch (error) {
      consumerMetrics.messagesFailed++;

      const retryCount = (msg.properties.headers && msg.properties.headers['x-retry-count']) || 0;
      const maxRetries = config.retry.attempts;

      logger.error('Error processing message', {
        eventId: event?.event_id || 'unknown',
        error: error.message,
        retryCount,
        maxRetries,
      });

      if (retryCount < maxRetries) {
        /* Requeue with incremented retry count */
        logger.warn('Requeuing message with retry count', {
          eventId: event?.event_id || 'unknown',
          retryCount: retryCount + 1,
        });

        /* Reject and requeue = false, instead republish with retry header */
        channel.ack(msg);

        const headers = { ...msg.properties.headers, 'x-retry-count': retryCount + 1 };
        channel.publish(
          config.rabbitmq.exchange,
          config.rabbitmq.routingKey,
          msg.content,
          {
            persistent: true,
            headers,
            contentType: 'application/json',
          }
        );

      } else {
        /* Max retries exceeded — message goes to DLQ via NACK + no-requeue */
        logger.error('Max retries exceeded — sending to DLQ', {
          eventId: event?.event_id || 'unknown',
          retryCount,
        });

        consumerMetrics.messagesDLQ++;
        channel.nack(msg, false, false);
      }
    }
  });

  logger.info('Consumer started successfully');
};

/**
 * Returns consumer metrics.
 */
const getConsumerMetrics = () => ({ ...consumerMetrics });

module.exports = { startConsumer, getConsumerMetrics };
