'use strict';

const { Sequelize } = require('sequelize');
const config = require('./index');
const logger = require('../utils/logger');

/**
 * Sequelize database connection.
 * Uses connection pooling for production readiness.
 */
const sequelize = new Sequelize(
  config.database.database,
  config.database.username,
  config.database.password,
  {
    host: config.database.host,
    port: config.database.port,
    dialect: config.database.dialect,
    pool: config.database.pool,
    logging: config.database.logging ? (msg) => logger.debug(msg) : false,
    define: {
      timestamps: true,
      underscored: true,
    },
  }
);

/**
 * Tests the database connection.
 */
const connectDatabase = async () => {
  try {
    await sequelize.authenticate();
    logger.info('MySQL database connection established', {
      host: config.database.host,
      port: config.database.port,
      database: config.database.database,
    });

    /* Sync models — creates tables if they don't exist */
    await sequelize.sync({ alter: false });
    logger.info('Database models synchronized');

    return sequelize;
  } catch (error) {
    logger.error('Failed to connect to MySQL database', {
      error: error.message,
      host: config.database.host,
      port: config.database.port,
    });
    throw error;
  }
};

module.exports = { sequelize, connectDatabase };
