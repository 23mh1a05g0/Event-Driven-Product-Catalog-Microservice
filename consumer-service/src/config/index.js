'use strict';

require('dotenv').config();

/**
 * Centralized configuration loader for the Consumer Service.
 */
const config = {
  env: process.env.NODE_ENV || 'development',

  server: {
    port: parseInt(process.env.PORT, 10) || 3002,
    host: process.env.HOST || '0.0.0.0',
  },

  database: {
    host: process.env.MYSQL_HOST || 'localhost',
    port: parseInt(process.env.MYSQL_PORT, 10) || 3306,
    username: process.env.MYSQL_USER || 'catalog_user',
    password: process.env.MYSQL_PASSWORD || 'catalog_secret_2024',
    database: process.env.MYSQL_DATABASE || 'product_catalog',
    dialect: 'mysql',
    pool: {
      min: parseInt(process.env.MYSQL_POOL_MIN, 10) || 2,
      max: parseInt(process.env.MYSQL_POOL_MAX, 10) || 10,
      idle: parseInt(process.env.MYSQL_POOL_IDLE, 10) || 10000,
      acquire: parseInt(process.env.MYSQL_POOL_ACQUIRE, 10) || 30000,
    },
    logging: false,
  },

  rabbitmq: {
    url: process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672',
    exchange: process.env.RABBITMQ_EXCHANGE || 'product_exchange',
    routingKey: process.env.RABBITMQ_ROUTING_KEY || 'product_routing_key',
    queue: process.env.RABBITMQ_QUEUE || 'product_queue',
    dlx: process.env.RABBITMQ_DLX || 'product_dlx',
    dlq: process.env.RABBITMQ_DLQ || 'product_dlq',
    prefetch: parseInt(process.env.RABBITMQ_PREFETCH, 10) || 1,
    reconnectInterval: parseInt(process.env.RABBITMQ_RECONNECT_INTERVAL, 10) || 5000,
    maxReconnectAttempts: parseInt(process.env.RABBITMQ_MAX_RECONNECT_ATTEMPTS, 10) || 50,
  },

  retry: {
    attempts: parseInt(process.env.RETRY_ATTEMPTS, 10) || 3,
    baseDelay: parseInt(process.env.RETRY_BASE_DELAY, 10) || 1000,
    maxDelay: parseInt(process.env.RETRY_MAX_DELAY, 10) || 10000,
  },

  logging: {
    level: process.env.LOG_LEVEL || 'info',
    dir: process.env.LOG_DIR || 'logs',
  },
};

module.exports = config;
