'use strict';

jest.mock('../../producer-service/src/rabbitmq/publisher', () => ({
  publish: jest.fn(),
}));

jest.mock('../../producer-service/src/utils/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn(),
}));

const { EventService } = require('../../producer-service/src/services/event.service');
const { ValidationError } = require('../../producer-service/src/utils/errors');

describe('EventService', () => {
  let eventService;
  let mockRepository;

  beforeEach(() => {
    mockRepository = {
      save: jest.fn().mockResolvedValue(true),
    };
    eventService = new EventService(mockRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should process a valid ProductCreated event', async () => {
    const body = {
      event_type: 'ProductCreated',
      product_id: 'P101',
      payload: {
        name: 'Laptop',
        description: 'Gaming Laptop',
        price: 70000,
        stock: 20,
      },
    };

    const event = await eventService.processEvent(body);

    expect(event).toHaveProperty('event_id');
    expect(event).toHaveProperty('timestamp');
    expect(event.event_type).toBe('ProductCreated');
    expect(event.product_id).toBe('P101');
    expect(event.payload.name).toBe('Laptop');
    expect(mockRepository.save).toHaveBeenCalledWith(event);
  });

  it('should process a valid ProductUpdated event', async () => {
    const body = {
      event_type: 'ProductUpdated',
      product_id: 'P101',
      payload: { price: 65000 },
    };

    const event = await eventService.processEvent(body);

    expect(event.event_type).toBe('ProductUpdated');
    expect(event.payload.price).toBe(65000);
    expect(mockRepository.save).toHaveBeenCalledTimes(1);
  });

  it('should process a valid ProductDeleted event', async () => {
    const body = {
      event_type: 'ProductDeleted',
      product_id: 'P101',
      payload: {},
    };

    const event = await eventService.processEvent(body);

    expect(event.event_type).toBe('ProductDeleted');
    expect(mockRepository.save).toHaveBeenCalledTimes(1);
  });

  it('should throw ValidationError for invalid body', async () => {
    const body = {
      event_type: 'InvalidType',
      product_id: 'P101',
      payload: {},
    };

    await expect(eventService.processEvent(body)).rejects.toThrow(ValidationError);
    expect(mockRepository.save).not.toHaveBeenCalled();
  });

  it('should throw ValidationError for missing required fields', async () => {
    const body = {};

    await expect(eventService.processEvent(body)).rejects.toThrow(ValidationError);
  });

  it('should generate unique event_id for each event', async () => {
    const body = {
      event_type: 'ProductCreated',
      product_id: 'P101',
      payload: { name: 'Test', price: 100, stock: 10 },
    };

    const event1 = await eventService.processEvent(body);
    const event2 = await eventService.processEvent(body);

    expect(event1.event_id).not.toBe(event2.event_id);
  });

  it('should propagate repository errors', async () => {
    mockRepository.save.mockRejectedValue(new Error('RabbitMQ down'));

    const body = {
      event_type: 'ProductCreated',
      product_id: 'P101',
      payload: { name: 'Test', price: 100, stock: 10 },
    };

    await expect(eventService.processEvent(body)).rejects.toThrow('RabbitMQ down');
  });
});
