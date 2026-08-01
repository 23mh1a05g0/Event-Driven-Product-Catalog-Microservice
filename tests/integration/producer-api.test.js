'use strict';

jest.mock('../../producer-service/src/rabbitmq/connection', () => ({
  getStatus: jest.fn().mockReturnValue(true),
  getChannel: jest.fn().mockReturnValue({}),
  connect: jest.fn().mockResolvedValue({}),
  close: jest.fn().mockResolvedValue(),
}));

jest.mock('../../producer-service/src/rabbitmq/publisher', () => ({
  publish: jest.fn().mockResolvedValue(true),
}));

const request = require('supertest');
const createApp = require('../../producer-service/src/app');

describe('Producer API — Integration', () => {
  let app;

  beforeAll(() => {
    app = createApp();
  });

  describe('POST /api/products/events', () => {
    it('should publish a ProductCreated event — 201', async () => {
      const response = await request(app)
        .post('/api/products/events')
        .send({
          event_type: 'ProductCreated',
          product_id: 'P101',
          payload: {
            name: 'Laptop',
            description: 'Gaming Laptop',
            price: 70000,
            stock: 20,
          },
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.event_id).toBeDefined();
      expect(response.body.data.event_type).toBe('ProductCreated');
      expect(response.body.data.product_id).toBe('P101');
    });

    it('should publish a ProductUpdated event — 201', async () => {
      const response = await request(app)
        .post('/api/products/events')
        .send({
          event_type: 'ProductUpdated',
          product_id: 'P101',
          payload: { price: 65000, stock: 15 },
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.event_type).toBe('ProductUpdated');
    });

    it('should publish a ProductDeleted event — 201', async () => {
      const response = await request(app)
        .post('/api/products/events')
        .send({
          event_type: 'ProductDeleted',
          product_id: 'P101',
          payload: {},
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.event_type).toBe('ProductDeleted');
    });

    it('should reject invalid event_type — 400', async () => {
      const response = await request(app)
        .post('/api/products/events')
        .send({
          event_type: 'InvalidType',
          product_id: 'P101',
          payload: {},
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should reject missing required fields — 400', async () => {
      const response = await request(app)
        .post('/api/products/events')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should include X-Request-ID header', async () => {
      const response = await request(app)
        .post('/api/products/events')
        .send({
          event_type: 'ProductCreated',
          product_id: 'P101',
          payload: { name: 'Test', price: 100, stock: 10 },
        })
        .expect(201);

      expect(response.headers['x-request-id']).toBeDefined();
    });
  });

  describe('GET /api/health', () => {
    it('should return health status — 200', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.service).toBe('producer-service');
      expect(response.body.data.status).toBe('healthy');
      expect(response.body.data.dependencies.rabbitmq).toBe('connected');
    });
  });

  describe('GET /api/metrics', () => {
    it('should return metrics — 200', async () => {
      const response = await request(app)
        .get('/api/metrics')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.service).toBe('producer-service');
      expect(response.body.data).toHaveProperty('uptime');
    });
  });

  describe('404 Handler', () => {
    it('should return 404 for unknown routes', async () => {
      const response = await request(app)
        .get('/api/unknown')
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });
});
