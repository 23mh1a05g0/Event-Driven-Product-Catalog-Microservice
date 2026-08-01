'use strict';

const ProcessedEvent = require('../models/processed-event.model');
const logger = require('../utils/logger');
const { DatabaseError } = require('../utils/errors');

/**
 * ProcessedEvent Repository — idempotency tracking.
 */
class ProcessedEventRepository {
  constructor(model) {
    this.model = model;
  }

  /**
   * Checks if an event has already been processed.
   *
   * @param {string} eventId - The event UUID.
   * @returns {Promise<boolean>} True if already processed.
   */
  async exists(eventId) {
    try {
      const event = await this.model.findByPk(eventId);
      return !!event;
    } catch (error) {
      logger.error('Failed to check processed event', { eventId, error: error.message });
      throw new DatabaseError(`Failed to check event: ${error.message}`);
    }
  }

  /**
   * Stores an event ID to mark it as processed.
   *
   * @param {string} eventId - The event UUID.
   */
  async store(eventId) {
    try {
      await this.model.create({
        event_id: eventId,
        processed_at: new Date(),
      });
      logger.info('Event marked as processed', { eventId });
    } catch (error) {
      /* Ignore duplicate key errors — event was already processed */
      if (error.name === 'SequelizeUniqueConstraintError') {
        logger.warn('Event already marked as processed (duplicate)', { eventId });
        return;
      }
      logger.error('Failed to store processed event', { eventId, error: error.message });
      throw new DatabaseError(`Failed to store event: ${error.message}`);
    }
  }
}

module.exports = new ProcessedEventRepository(ProcessedEvent);
module.exports.ProcessedEventRepository = ProcessedEventRepository;
