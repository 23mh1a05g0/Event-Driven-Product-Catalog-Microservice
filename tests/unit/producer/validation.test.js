'use strict';

const { validateEvent } = require('../../producer-service/src/validators/event.validator');

describe('Event Validator', () => {
  describe('ProductCreated', () => {
    it('should validate a valid ProductCreated event', () => {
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

      const { error, value } = validateEvent(body);
      expect(error).toBeNull();
      expect(value.event_type).toBe('ProductCreated');
      expect(value.product_id).toBe('P101');
      expect(value.payload.name).toBe('Laptop');
    });

    it('should reject ProductCreated without name', () => {
      const body = {
        event_type: 'ProductCreated',
        product_id: 'P101',
        payload: {
          description: 'Gaming Laptop',
          price: 70000,
          stock: 20,
        },
      };

      const { error } = validateEvent(body);
      expect(error).not.toBeNull();
    });

    it('should reject ProductCreated without price', () => {
      const body = {
        event_type: 'ProductCreated',
        product_id: 'P101',
        payload: {
          name: 'Laptop',
          stock: 20,
        },
      };

      const { error } = validateEvent(body);
      expect(error).not.toBeNull();
    });

    it('should reject negative price', () => {
      const body = {
        event_type: 'ProductCreated',
        product_id: 'P101',
        payload: {
          name: 'Laptop',
          price: -100,
          stock: 20,
        },
      };

      const { error } = validateEvent(body);
      expect(error).not.toBeNull();
    });

    it('should reject negative stock', () => {
      const body = {
        event_type: 'ProductCreated',
        product_id: 'P101',
        payload: {
          name: 'Laptop',
          price: 70000,
          stock: -5,
        },
      };

      const { error } = validateEvent(body);
      expect(error).not.toBeNull();
    });
  });

  describe('ProductUpdated', () => {
    it('should validate a valid ProductUpdated event', () => {
      const body = {
        event_type: 'ProductUpdated',
        product_id: 'P101',
        payload: {
          price: 65000,
          stock: 15,
        },
      };

      const { error, value } = validateEvent(body);
      expect(error).toBeNull();
      expect(value.payload.price).toBe(65000);
    });

    it('should reject ProductUpdated with empty payload', () => {
      const body = {
        event_type: 'ProductUpdated',
        product_id: 'P101',
        payload: {},
      };

      const { error } = validateEvent(body);
      expect(error).not.toBeNull();
    });
  });

  describe('ProductDeleted', () => {
    it('should validate a valid ProductDeleted event', () => {
      const body = {
        event_type: 'ProductDeleted',
        product_id: 'P101',
        payload: {},
      };

      const { error, value } = validateEvent(body);
      expect(error).toBeNull();
      expect(value.event_type).toBe('ProductDeleted');
    });
  });

  describe('Invalid events', () => {
    it('should reject invalid event_type', () => {
      const body = {
        event_type: 'InvalidEvent',
        product_id: 'P101',
        payload: {},
      };

      const { error } = validateEvent(body);
      expect(error).not.toBeNull();
    });

    it('should reject missing event_type', () => {
      const body = {
        product_id: 'P101',
        payload: {},
      };

      const { error } = validateEvent(body);
      expect(error).not.toBeNull();
    });

    it('should reject missing product_id', () => {
      const body = {
        event_type: 'ProductCreated',
        payload: {
          name: 'Laptop',
          price: 70000,
          stock: 20,
        },
      };

      const { error } = validateEvent(body);
      expect(error).not.toBeNull();
    });

    it('should reject missing payload', () => {
      const body = {
        event_type: 'ProductCreated',
        product_id: 'P101',
      };

      const { error } = validateEvent(body);
      expect(error).not.toBeNull();
    });

    it('should reject empty body', () => {
      const { error } = validateEvent({});
      expect(error).not.toBeNull();
    });
  });
});
