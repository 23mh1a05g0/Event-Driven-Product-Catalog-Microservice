'use strict';

const swaggerJSDoc = require('swagger-jsdoc');
const config = require('./index');

/**
 * Swagger/OpenAPI 3.0 configuration.
 */
const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Product Catalog — Producer Service API',
    version: '1.0.0',
    description: 'Event-Driven Product Catalog Microservice. This service accepts product lifecycle events and publishes them to RabbitMQ for asynchronous processing.',
    contact: {
      name: 'Enterprise Team',
      email: 'team@enterprise.com',
    },
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT',
    },
  },
  servers: [
    {
      url: `http://localhost:${config.server.port}`,
      description: 'Development Server',
    },
  ],
  tags: [
    { name: 'Events', description: 'Product lifecycle event operations' },
    { name: 'Health', description: 'Service health and metrics' },
  ],
};

const options = {
  swaggerDefinition,
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
