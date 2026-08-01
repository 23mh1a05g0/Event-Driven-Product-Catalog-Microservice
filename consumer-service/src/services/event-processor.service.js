'use strict';

const processedEventRepository = require('../repositories/processed-event.repository');
const productService = require('./product.service');
const logger = require('../utils/logger');
const { EVENT_TYPES } = require('../config/constants');
const { retry } = require('../utils/retry');
const config = require('../config');

/**
 * Event Processor Service.
 * Orchestrates event processing: idempotency check → route → persist → ACK.
 */
class EventProcessorService {
  constructor(eventRepo, prodService) {
    this.processedEventRepository = eventRepo;
    this.productService = prodService;
  }

  /**
   * Processes a single event message.
   * Returns true if processed successfully (ACK), false if already processed (ACK+ignore).
   *
   * @param {Object} event - Parsed event object.
   * @returns {Promise<boolean>} True if event was processed, false if duplicate.
   */
  async processEvent(event) {
    const { event_id, event_type, product_id, payload } = event;

    logger.info('Processing event', { eventId: event_id, eventType: event_type, productId: product_id });

    /* Step 1: Idempotency check */
    const alreadyProcessed = await this.processedEventRepository.exists(event_id);
    if (alreadyProcessed) {
      logger.info('Duplicate event detected — ignoring', { eventId: event_id });
      return false;
    }

    /* Step 2: Route and execute with retry */
    await retry(
      async () => {
        await this._routeEvent(event_type, product_id, payload);
      },
      {
        attempts: config.retry.attempts,
        baseDelay: config.retry.baseDelay,
        maxDelay: config.retry.maxDelay,
        operationName: `processEvent:${event_type}:${product_id}`,
      }
    );

    /* Step 3: Store event_id for idempotency (after both DB and index success) */
    await this.processedEventRepository.store(event_id);

    logger.info('Event processed successfully', {
      eventId: event_id,
      eventType: event_type,
      productId: product_id,
    });

    return true;
  }

  /**
   * Routes the event to the appropriate handler based on event type.
   */
  async _routeEvent(eventType, productId, payload) {
    switch (eventType) {
      case EVENT_TYPES.PRODUCT_CREATED:
        await this.productService.createProduct(productId, payload);
        break;

      case EVENT_TYPES.PRODUCT_UPDATED:
        await this.productService.updateProduct(productId, payload);
        break;

      case EVENT_TYPES.PRODUCT_DELETED:
        await this.productService.deleteProduct(productId);
        break;

      default:
        logger.warn('Unknown event type — skipping', { eventType });
    }
  }
}

module.exports = new EventProcessorService(processedEventRepository, productService);
module.exports.EventProcessorService = EventProcessorService;
