'use strict';

const publisher = require('../rabbitmq/publisher');
const logger = require('../utils/logger');

/**
 * Event Repository — Repository Pattern.
 * Abstracts the data access layer for publishing events.
 * The producer's "data store" is RabbitMQ (the message broker).
 */
class EventRepository {
  constructor(rabbitPublisher) {
    this.publisher = rabbitPublisher;
  }

  /**
   * Persists an event by publishing it to the message broker.
   *
   * @param {Object} event - The enriched event object.
   * @returns {Promise<boolean>} True if published successfully.
   */
  async save(event) {
    logger.debug('EventRepository.save — publishing event', {
      eventId: event.event_id,
      eventType: event.event_type,
    });

    return this.publisher.publish(event);
  }
}

/* Default instance with injected publisher — Dependency Injection */
module.exports = new EventRepository(publisher);
module.exports.EventRepository = EventRepository;
