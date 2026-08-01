'use strict';

jest.mock('../../consumer-service/src/utils/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn(),
}));

const { ProductRepository } = require('../../consumer-service/src/repositories/product.repository');

describe('ProductRepository', () => {
  let repository;
  let mockModel;

  beforeEach(() => {
    mockModel = {
      create: jest.fn(),
      findByPk: jest.fn(),
      update: jest.fn(),
      findAll: jest.fn(),
    };
    repository = new ProductRepository(mockModel);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a product', async () => {
      const data = { id: 'P101', name: 'Laptop', price: 70000, stock: 20, status: 'active' };
      mockModel.create.mockResolvedValue(data);

      const result = await repository.create(data);
      expect(result).toEqual(data);
      expect(mockModel.create).toHaveBeenCalledWith(data);
    });

    it('should throw DatabaseError on failure', async () => {
      mockModel.create.mockRejectedValue(new Error('Duplicate key'));
      const data = { id: 'P101', name: 'Laptop', price: 70000, stock: 20 };

      await expect(repository.create(data)).rejects.toThrow('Failed to create product');
    });
  });

  describe('findById', () => {
    it('should find a product by ID', async () => {
      const product = { id: 'P101', name: 'Laptop' };
      mockModel.findByPk.mockResolvedValue(product);

      const result = await repository.findById('P101');
      expect(result).toEqual(product);
    });

    it('should return null for non-existent product', async () => {
      mockModel.findByPk.mockResolvedValue(null);

      const result = await repository.findById('P999');
      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update a product', async () => {
      const updatedProduct = { id: 'P101', name: 'Laptop', price: 65000, get: jest.fn() };
      mockModel.update.mockResolvedValue([1]);
      mockModel.findByPk.mockResolvedValue(updatedProduct);

      const result = await repository.update('P101', { price: 65000 });
      expect(result).toEqual(updatedProduct);
      expect(mockModel.update).toHaveBeenCalledWith({ price: 65000 }, { where: { id: 'P101' } });
    });

    it('should return null when product not found', async () => {
      mockModel.update.mockResolvedValue([0]);

      const result = await repository.update('P999', { price: 65000 });
      expect(result).toBeNull();
    });
  });

  describe('softDelete', () => {
    it('should perform logical delete', async () => {
      mockModel.update.mockResolvedValue([1]);

      const result = await repository.softDelete('P101');
      expect(result).toBe(true);
      expect(mockModel.update).toHaveBeenCalledWith(
        { status: 'deleted' },
        { where: { id: 'P101' } }
      );
    });

    it('should return null when product not found', async () => {
      mockModel.update.mockResolvedValue([0]);

      const result = await repository.softDelete('P999');
      expect(result).toBeNull();
    });
  });

  describe('findAllActive', () => {
    it('should return all active products', async () => {
      const products = [
        { id: 'P101', name: 'A', status: 'active' },
        { id: 'P102', name: 'B', status: 'active' },
      ];
      mockModel.findAll.mockResolvedValue(products);

      const result = await repository.findAllActive();
      expect(result).toHaveLength(2);
      expect(mockModel.findAll).toHaveBeenCalledWith({ where: { status: 'active' }, raw: true });
    });
  });
});
