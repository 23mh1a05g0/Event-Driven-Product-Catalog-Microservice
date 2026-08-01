'use strict';

jest.mock('../../consumer-service/src/config/database', () => ({
  sequelize: {
    authenticate: jest.fn().mockResolvedValue(),
    sync: jest.fn().mockResolvedValue(),
    close: jest.fn().mockResolvedValue(),
  },
  connectDatabase: jest.fn().mockResolvedValue(),
}));

jest.mock('../../consumer-service/src/rabbitmq/connection', () => ({
  getStatus: jest.fn().mockReturnValue(true),
  getChannel: jest.fn().mockReturnValue({}),
  connect: jest.fn().mockResolvedValue({}),
  close: jest.fn().mockResolvedValue(),
}));

jest.mock('../../consumer-service/src/rabbitmq/consumer', () => ({
  startConsumer: jest.fn().mockResolvedValue(),
  getConsumerMetrics: jest.fn().mockReturnValue({
    messagesReceived: 5,
    messagesProcessed: 4,
    messagesFailed: 1,
    messagesDuplicate: 0,
    messagesDLQ: 0,
  }),
}));

/* Pre-populate the search index */
const searchIndex = require('../../consumer-service/src/search/search-index');

const request = require('supertest');
const createApp = require('../../consumer-service/src/app');

describe('Consumer Search API — Integration', () => {
  let app;

  beforeAll(() => {
    searchIndex.clear();
    searchIndex.upsert('P101', {
      name: 'Gaming Laptop',
      description: 'High-end gaming laptop with RTX 4090',
      price: 70000,
      stock: 20,
    });
    searchIndex.upsert('P102', {
      name: 'Wireless Mouse',
      description: 'Ergonomic wireless mouse',
      price: 2500,
      stock: 100,
    });
    searchIndex.upsert('P103', {
      name: 'Mechanical Keyboard',
      description: 'RGB mechanical keyboard for gaming',
      price: 5000,
      stock: 50,
    });

    app = createApp();
  });

  describe('GET /api/products/search', () => {
    it('should find products by name — laptop', async () => {
      const response = await request(app)
        .get('/api/products/search?q=laptop')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.count).toBe(1);
      expect(response.body.data.products[0].product_id).toBe('P101');
    });

    it('should find products by description — gaming', async () => {
      const response = await request(app)
        .get('/api/products/search?q=gaming')
        .expect(200);

      expect(response.body.data.count).toBe(2);
    });

    it('should be case-insensitive', async () => {
      const response = await request(app)
        .get('/api/products/search?q=MOUSE')
        .expect(200);

      expect(response.body.data.count).toBe(1);
      expect(response.body.data.products[0].product_id).toBe('P102');
    });

    it('should return empty array for no matches', async () => {
      const response = await request(app)
        .get('/api/products/search?q=smartphone')
        .expect(200);

      expect(response.body.data.count).toBe(0);
      expect(response.body.data.products).toHaveLength(0);
    });

    it('should handle empty query', async () => {
      const response = await request(app)
        .get('/api/products/search?q=')
        .expect(200);

      expect(response.body.data.count).toBe(0);
    });

    it('should handle missing query parameter', async () => {
      const response = await request(app)
        .get('/api/products/search')
        .expect(200);

      expect(response.body.data.count).toBe(0);
    });
  });

  describe('GET /api/health', () => {
    it('should return consumer health status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.service).toBe('consumer-service');
    });
  });

  describe('GET /api/metrics', () => {
    it('should return consumer metrics', async () => {
      const response = await request(app)
        .get('/api/metrics')
        .expect(200);

      expect(response.body.data.consumer.messagesReceived).toBe(5);
    });
  });
});
