'use strict';

const { v4: uuidv4 } = require('uuid');
const { validateEvent } = require('../validators/event.validator');
const eventRepository = require('../repositories/event.repository');
const { ValidationError } = require('../utils/errors');
const logger = require('../utils/logger');

/**
 * Event Service — Service Layer Pattern.
 * Contains all business logic for event processing.
 * Validates, enriches, and delegates persistence to the repository.
 */
class EventService {
  constructor(repository) {
    this.repository = repository;
  }

  /**
   * Processes an incoming event request.
   *
   * 1. Validates the request body.
   * 2. Enriches the event with UUID and timestamp.
   * 3. Publishes the event via the repository.
   *
   * @param {Object} body - Raw request body.
   * @returns {Promise<Object>} The enriched event.
   * @throws {ValidationError} If the body fails validation.
   */
  async processEvent(body) {
    /* Step 1: Validate */
    const { error, value } = validateEvent(body);

    if (error) {
      const details = error.details.map((d) => ({
        field: d.path.join('.'),
        message: d.message,
      }));

      throw new ValidationError('Validation failed', details);
    }

    /* Step 2: Enrich */
    const event = {
      event_id: uuidv4(),
      timestamp: new Date().toISOString(),
      event_type: value.event_type,
      product_id: value.product_id,
      payload: value.payload,
    };

    logger.info('Event enriched', {
      eventId: event.event_id,
      eventType: event.event_type,
      productId: event.product_id,
    });

    /* Step 3: Publish */
    await this.repository.save(event);

    return event;
  }
}

/* Default instance with injected repository — Dependency Injection */
module.exports = new EventService(eventRepository);
module.exports.EventService = EventService;
