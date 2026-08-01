'use strict';

const amqplib = require('amqplib');
const config = require('../config');
const logger = require('../utils/logger');

/**
 * RabbitMQ Connection Manager.
 * Handles connection lifecycle, automatic reconnection, and topology setup.
 */
class RabbitMQConnection {
  constructor() {
    this.connection = null;
    this.channel = null;
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.reconnectTimer = null;
  }

  /**
   * Establishes connection and sets up exchange/queue topology.
   */
  async connect() {
    try {
      logger.info('Connecting to RabbitMQ...', { url: config.rabbitmq.url.replace(/\/\/.*@/, '//*****@') });

      this.connection = await amqplib.connect(config.rabbitmq.url);
      this.channel = await this.connection.createChannel();

      /* Setup Dead Letter Exchange and Queue */
      await this.channel.assertExchange(config.rabbitmq.dlx, 'direct', { durable: true });
      await this.channel.assertQueue(config.rabbitmq.dlq, { durable: true });
      await this.channel.bindQueue(config.rabbitmq.dlq, config.rabbitmq.dlx, config.rabbitmq.routingKey);

      /* Setup Main Exchange and Queue with DLX binding */
      await this.channel.assertExchange(config.rabbitmq.exchange, 'direct', { durable: true });
      await this.channel.assertQueue(config.rabbitmq.queue, {
        durable: true,
        arguments: {
          'x-dead-letter-exchange': config.rabbitmq.dlx,
          'x-dead-letter-routing-key': config.rabbitmq.routingKey,
        },
      });
      await this.channel.bindQueue(config.rabbitmq.queue, config.rabbitmq.exchange, config.rabbitmq.routingKey);

      this.isConnected = true;
      this.reconnectAttempts = 0;

      logger.info('RabbitMQ connected and topology established', {
        exchange: config.rabbitmq.exchange,
        queue: config.rabbitmq.queue,
        dlx: config.rabbitmq.dlx,
        dlq: config.rabbitmq.dlq,
      });

      /* Handle connection close/error for auto-reconnect */
      this.connection.on('close', () => {
        logger.warn('RabbitMQ connection closed');
        this.isConnected = false;
        this._scheduleReconnect();
      });

      this.connection.on('error', (err) => {
        logger.error('RabbitMQ connection error', { error: err.message });
        this.isConnected = false;
      });

      return this.channel;
    } catch (error) {
      logger.error('Failed to connect to RabbitMQ', { error: error.message });
      this.isConnected = false;
      this._scheduleReconnect();
      throw error;
    }
  }

  /**
   * Schedules a reconnection attempt with bounded retries.
   */
  _scheduleReconnect() {
    if (this.reconnectAttempts >= config.rabbitmq.maxReconnectAttempts) {
      logger.error('Max RabbitMQ reconnect attempts reached. Giving up.', {
        attempts: this.reconnectAttempts,
      });
      return;
    }

    this.reconnectAttempts++;
    const delay = config.rabbitmq.reconnectInterval;

    logger.info(`Scheduling RabbitMQ reconnect in ${delay}ms`, {
      attempt: this.reconnectAttempts,
      maxAttempts: config.rabbitmq.maxReconnectAttempts,
    });

    this.reconnectTimer = setTimeout(async () => {
      try {
        await this.connect();
      } catch (error) {
        /* connect() already schedules next retry */
      }
    }, delay);
  }

  /**
   * Returns the current channel instance.
   */
  getChannel() {
    return this.channel;
  }

  /**
   * Returns connection status.
   */
  getStatus() {
    return this.isConnected;
  }

  /**
   * Gracefully closes connection and channel.
   */
  async close() {
    try {
      if (this.reconnectTimer) {
        clearTimeout(this.reconnectTimer);
      }
      if (this.channel) {
        await this.channel.close();
      }
      if (this.connection) {
        await this.connection.close();
      }
      this.isConnected = false;
      logger.info('RabbitMQ connection closed gracefully');
    } catch (error) {
      logger.error('Error closing RabbitMQ connection', { error: error.message });
    }
  }
}

/* Singleton instance */
const rabbitMQConnection = new RabbitMQConnection();

module.exports = rabbitMQConnection;
