'use strict';

const eventService = require('../services/event.service');
const { sendSuccess } = require('../utils/response');
const { HTTP_STATUS, MESSAGES } = require('../config/constants');

/**
 * Event Controller.
 * Thin layer — delegates to the service and formats the HTTP response.
 */
class EventController {
  /**
   * POST /api/products/events
   * Accepts a product lifecycle event and publishes it to the message broker.
   */
  async publishEvent(req, res, next) {
    try {
      const event = await eventService.processEvent(req.body);

      return sendSuccess(res, HTTP_STATUS.CREATED, MESSAGES.EVENT_PUBLISHED, {
        event_id: event.event_id,
        event_type: event.event_type,
        product_id: event.product_id,
        timestamp: event.timestamp,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new EventController();
