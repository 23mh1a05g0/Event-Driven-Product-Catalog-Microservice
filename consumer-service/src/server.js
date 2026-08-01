'use strict';

const createApp = require('./app');
const config = require('./config');
const logger = require('./utils/logger');
const { connectDatabase, sequelize } = require('./config/database');
const rabbitMQConnection = require('./rabbitmq/connection');
const { initializeConsumer } = require('./consumers/event.consumer');
const productService = require('./services/product.service');
const { SERVICE_NAME } = require('./config/constants');

/**
 * Server bootstrap for the Consumer Service.
 * Initialization order:
 *   1. Database connection + model sync
 *   2. Rebuild search index from database
 *   3. RabbitMQ connection
 *   4. Start consumer listener
 *   5. Start HTTP server (search API + health)
 */
const startServer = async () => {
  try {
    /* Step 1: Connect to MySQL */
    await connectDatabase();
    logger.info('MySQL database connected');

    /* Step 2: Rebuild search index from existing data */
    await productService.rebuildSearchIndex();

    /* Step 3: Connect to RabbitMQ */
    await rabbitMQConnection.connect();
    logger.info('RabbitMQ connection established');

    /* Step 4: Start consuming messages */
    await initializeConsumer();

    /* Step 5: Start HTTP server for Search API */
    const app = createApp();
    const server = app.listen(config.server.port, config.server.host, () => {
      logger.info(`${SERVICE_NAME} is running`, {
        port: config.server.port,
        host: config.server.host,
        env: config.env,
        searchEndpoint: `http://localhost:${config.server.port}/api/products/search`,
        healthEndpoint: `http://localhost:${config.server.port}/api/health`,
      });
    });

    /* ───────── Graceful Shutdown ───────── */
    const gracefulShutdown = async (signal) => {
      logger.info(`${signal} received. Starting graceful shutdown...`);

      server.close(async () => {
        logger.info('HTTP server closed');

        try {
          await rabbitMQConnection.close();
          await sequelize.close();
          logger.info('All connections closed. Exiting.');
          process.exit(0);
        } catch (error) {
          logger.error('Error during shutdown', { error: error.message });
          process.exit(1);
        }
      });

      setTimeout(() => {
        logger.error('Graceful shutdown timed out. Forcing exit.');
        process.exit(1);
      }, 30000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    process.on('unhandledRejection', (reason) => {
      logger.error('Unhandled Rejection', { error: reason?.message || reason });
    });

    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception', { error: error.message, stack: error.stack });
      gracefulShutdown('uncaughtException');
    });

  } catch (error) {
    logger.error('Failed to start server', { error: error.message, stack: error.stack });
    process.exit(1);
  }
};

startServer();
