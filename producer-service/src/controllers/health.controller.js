'use strict';

const rabbitMQConnection = require('../rabbitmq/connection');
const { sendSuccess } = require('../utils/response');
const { HTTP_STATUS, MESSAGES, SERVICE_NAME } = require('../config/constants');

/* Metrics counters — in-memory for simplicity */
const metrics = {
  requestsTotal: 0,
  eventsPublished: 0,
  errorsTotal: 0,
  startTime: Date.now(),
};

/**
 * Health & Metrics Controller.
 */
class HealthController {
  /**
   * GET /api/health
   */
  async healthCheck(_req, res) {
    const rabbitMQStatus = rabbitMQConnection.getStatus();

    const health = {
      service: SERVICE_NAME,
      status: rabbitMQStatus ? 'healthy' : 'degraded',
      uptime: Math.floor((Date.now() - metrics.startTime) / 1000),
      timestamp: new Date().toISOString(),
      dependencies: {
        rabbitmq: rabbitMQStatus ? 'connected' : 'disconnected',
      },
    };

    const statusCode = rabbitMQStatus ? HTTP_STATUS.OK : HTTP_STATUS.SERVICE_UNAVAILABLE;
    const message = rabbitMQStatus ? MESSAGES.HEALTH_OK : MESSAGES.HEALTH_DEGRADED;

    return sendSuccess(res, statusCode, message, health);
  }

  /**
   * GET /api/metrics
   */
  async getMetrics(_req, res) {
    return sendSuccess(res, HTTP_STATUS.OK, 'Metrics retrieved', {
      service: SERVICE_NAME,
      uptime: Math.floor((Date.now() - metrics.startTime) / 1000),
      requests_total: metrics.requestsTotal,
      events_published: metrics.eventsPublished,
      errors_total: metrics.errorsTotal,
      timestamp: new Date().toISOString(),
    });
  }

  /* Increment helpers used by middleware / service */
  static incrementRequests() { metrics.requestsTotal++; }
  static incrementEvents() { metrics.eventsPublished++; }
  static incrementErrors() { metrics.errorsTotal++; }
}

module.exports = new HealthController();
module.exports.HealthController = HealthController;
