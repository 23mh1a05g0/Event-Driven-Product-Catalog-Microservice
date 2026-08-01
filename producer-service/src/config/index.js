'use strict';

require('dotenv').config();

/**
 * Centralized configuration loader.
 * All values are sourced from environment variables with sensible defaults.
 */
const config = {
  env: process.env.NODE_ENV || 'development',
  
  server: {
    port: parseInt(process.env.PORT, 10) || 3001,
    host: process.env.HOST || '0.0.0.0',
  },

  rabbitmq: {
    url: process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672',
    exchange: process.env.RABBITMQ_EXCHANGE || 'product_exchange',
    routingKey: process.env.RABBITMQ_ROUTING_KEY || 'product_routing_key',
    queue: process.env.RABBITMQ_QUEUE || 'product_queue',
    dlx: process.env.RABBITMQ_DLX || 'product_dlx',
    dlq: process.env.RABBITMQ_DLQ || 'product_dlq',
    reconnectInterval: parseInt(process.env.RABBITMQ_RECONNECT_INTERVAL, 10) || 5000,
    maxReconnectAttempts: parseInt(process.env.RABBITMQ_MAX_RECONNECT_ATTEMPTS, 10) || 50,
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 900000,
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
  },

  logging: {
    level: process.env.LOG_LEVEL || 'info',
    dir: process.env.LOG_DIR || 'logs',
  },
};

module.exports = config;
