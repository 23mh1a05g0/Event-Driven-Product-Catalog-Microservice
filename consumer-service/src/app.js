'use strict';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');

const routes = require('./routes');
const errorMiddleware = require('./middlewares/error.middleware');
const requestIdMiddleware = require('./middlewares/request-id.middleware');
const loggingMiddleware = require('./middlewares/logging.middleware');
const { sendError } = require('./utils/response');
const { HTTP_STATUS, MESSAGES, API_PREFIX } = require('./config/constants');

/**
 * Express application factory for the Consumer Service.
 */
const createApp = () => {
  const app = express();

  /* Security */
  app.use(helmet());
  app.use(cors());

  /* Compression */
  app.use(compression());

  /* Body Parsing */
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  /* Request ID & Logging */
  app.use(requestIdMiddleware);
  app.use(loggingMiddleware);

  /* API Routes */
  app.use(API_PREFIX, routes);

  /* 404 Handler */
  app.use((_req, res) => {
    sendError(res, HTTP_STATUS.NOT_FOUND, MESSAGES.NOT_FOUND);
  });

  /* Global Error Handler */
  app.use(errorMiddleware);

  return app;
};

module.exports = createApp;
