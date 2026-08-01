'use strict';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');

const config = require('./config');
const routes = require('./routes');
const swaggerSpec = require('./config/swagger');
const errorMiddleware = require('./middlewares/error.middleware');
const requestIdMiddleware = require('./middlewares/request-id.middleware');
const loggingMiddleware = require('./middlewares/logging.middleware');
const { sendError } = require('./utils/response');
const { HTTP_STATUS, MESSAGES, API_PREFIX } = require('./config/constants');
const { HealthController } = require('./controllers/health.controller');

/**
 * Express application factory.
 * Configures all middleware, routes, and error handling.
 */
const createApp = () => {
  const app = express();

  /* ───────── Security ───────── */
  app.use(helmet());
  app.use(cors());

  /* ───────── Compression ───────── */
  app.use(compression());

  /* ───────── Rate Limiting ───────── */
  const limiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: MESSAGES.RATE_LIMIT_EXCEEDED },
  });
  app.use(limiter);

  /* ───────── Body Parsing ───────── */
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  /* ───────── Request ID & Logging ───────── */
  app.use(requestIdMiddleware);
  app.use((req, _res, next) => {
    HealthController.incrementRequests();
    next();
  });
  app.use(loggingMiddleware);

  /* ───────── Swagger UI ───────── */
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Product Catalog — Producer API',
  }));

  /* ───────── API Routes ───────── */
  app.use(API_PREFIX, routes);

  /* ───────── 404 Handler ───────── */
  app.use((_req, res) => {
    sendError(res, HTTP_STATUS.NOT_FOUND, MESSAGES.NOT_FOUND);
  });

  /* ───────── Global Error Handler ───────── */
  app.use(errorMiddleware);

  return app;
};

module.exports = createApp;
