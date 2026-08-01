'use strict';

const createApp = require('./app');
const config = require('./config');
const logger = require('./utils/logger');
const rabbitMQConnection = require('./rabbitmq/connection');
const { SERVICE_NAME } = require('./config/constants');

/**
 * Server bootstrap with graceful shutdown.
 */
const startServer = async () => {
  try {
    /* Connect to RabbitMQ */
    await rabbitMQConnection.connect();
    logger.info('RabbitMQ connection established');

    /* Create and start Express app */
    const app = createApp();
    const server = app.listen(config.server.port, config.server.host, () => {
      logger.info(`${SERVICE_NAME} is running`, {
        port: config.server.port,
        host: config.server.host,
        env: config.env,
        swagger: `http://localhost:${config.server.port}/api-docs`,
      });
    });

    /* ───────── Graceful Shutdown ───────── */
    const gracefulShutdown = async (signal) => {
      logger.info(`${signal} received. Starting graceful shutdown...`);

      /* Stop accepting new connections */
      server.close(async () => {
        logger.info('HTTP server closed');

        try {
          await rabbitMQConnection.close();
          logger.info('All connections closed. Exiting.');
          process.exit(0);
        } catch (error) {
          logger.error('Error during shutdown', { error: error.message });
          process.exit(1);
        }
      });

      /* Force shutdown after 30 seconds */
      setTimeout(() => {
        logger.error('Graceful shutdown timed out. Forcing exit.');
        process.exit(1);
      }, 30000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    /* Unhandled rejection / exception safety net */
    process.on('unhandledRejection', (reason) => {
      logger.error('Unhandled Rejection', { error: reason?.message || reason });
    });

    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception', { error: error.message, stack: error.stack });
      gracefulShutdown('uncaughtException');
    });

  } catch (error) {
    logger.error('Failed to start server', { error: error.message });
    process.exit(1);
  }
};

startServer();
