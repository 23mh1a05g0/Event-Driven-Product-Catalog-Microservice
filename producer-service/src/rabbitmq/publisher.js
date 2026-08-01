'use strict';

const config = require('../config');
const logger = require('../utils/logger');
const rabbitMQConnection = require('./connection');
const { RabbitMQError } = require('../utils/errors');

/**
 * RabbitMQ Publisher.
 * Publishes persistent JSON messages to the configured exchange.
 */
class RabbitMQPublisher {
  /**
   * Publishes an event message to the product exchange.
   *
   * @param {Object} event - The event object to publish.
   * @returns {Promise<boolean>} True if published successfully.
   * @throws {RabbitMQError} If the broker is unavailable.
   */
  async publish(event) {
    const channel = rabbitMQConnection.getChannel();

    if (!channel || !rabbitMQConnection.getStatus()) {
      throw new RabbitMQError('RabbitMQ channel is not available. Cannot publish message.');
    }

    const messageBuffer = Buffer.from(JSON.stringify(event));

    const published = channel.publish(
      config.rabbitmq.exchange,
      config.rabbitmq.routingKey,
      messageBuffer,
      {
        persistent: true,
        contentType: 'application/json',
        messageId: event.event_id,
        timestamp: Date.now(),
        headers: {
          'x-event-type': event.event_type,
          'x-product-id': event.product_id,
        },
      }
    );

    if (!published) {
      logger.warn('RabbitMQ publish returned false — channel buffer is full', {
        eventId: event.event_id,
      });
    }

    logger.info('Event published to RabbitMQ', {
      eventId: event.event_id,
      eventType: event.event_type,
      productId: event.product_id,
      exchange: config.rabbitmq.exchange,
      routingKey: config.rabbitmq.routingKey,
    });

    return published;
  }
}

module.exports = new RabbitMQPublisher();
