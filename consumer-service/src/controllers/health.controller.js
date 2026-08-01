'use strict';

const rabbitMQConnection = require('../rabbitmq/connection');
const { sequelize } = require('../config/database');
const searchIndex = require('../search/search-index');
const { getConsumerMetrics } = require('../consumers/event.consumer');
const { sendSuccess } = require('../utils/response');
const { HTTP_STATUS, MESSAGES, SERVICE_NAME } = require('../config/constants');

const startTime = Date.now();

/**
 * Health & Metrics Controller for Consumer Service.
 */
class HealthController {
  /**
   * GET /api/health
   */
  async healthCheck(_req, res) {
    const rabbitMQStatus = rabbitMQConnection.getStatus();

    let dbStatus = false;
    try {
      await sequelize.authenticate();
      dbStatus = true;
    } catch (_e) {
      /* DB is down */
    }

    const allHealthy = rabbitMQStatus && dbStatus;

    const health = {
      service: SERVICE_NAME,
      status: allHealthy ? 'healthy' : 'degraded',
      uptime: Math.floor((Date.now() - startTime) / 1000),
      timestamp: new Date().toISOString(),
      dependencies: {
        rabbitmq: rabbitMQStatus ? 'connected' : 'disconnected',
        mysql: dbStatus ? 'connected' : 'disconnected',
      },
      searchIndex: {
        size: searchIndex.size(),
      },
    };

    const statusCode = allHealthy ? HTTP_STATUS.OK : HTTP_STATUS.SERVICE_UNAVAILABLE;
    const message = allHealthy ? MESSAGES.HEALTH_OK : MESSAGES.HEALTH_DEGRADED;

    return sendSuccess(res, statusCode, message, health);
  }

  /**
   * GET /api/metrics
   */
  async getMetrics(_req, res) {
    const consumerMetrics = getConsumerMetrics();

    return sendSuccess(res, HTTP_STATUS.OK, 'Metrics retrieved', {
      service: SERVICE_NAME,
      uptime: Math.floor((Date.now() - startTime) / 1000),
      consumer: consumerMetrics,
      searchIndex: {
        size: searchIndex.size(),
      },
      timestamp: new Date().toISOString(),
    });
  }
}

module.exports = new HealthController();
