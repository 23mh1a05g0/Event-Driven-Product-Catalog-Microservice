'use strict';

jest.mock('../../consumer-service/src/utils/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn(),
}));

jest.mock('../../consumer-service/src/config', () => ({
  retry: { attempts: 3, baseDelay: 100, maxDelay: 500 },
}));

const { ProductService } = require('../../consumer-service/src/services/product.service');
const { SearchIndex } = require('../../consumer-service/src/search/search-index');

describe('ProductService', () => {
  let productService;
  let mockRepository;
  let searchIndex;

  beforeEach(() => {
    searchIndex = new SearchIndex();

    mockRepository = {
      create: jest.fn().mockResolvedValue({}),
      update: jest.fn(),
      softDelete: jest.fn().mockResolvedValue(true),
      findAllActive: jest.fn().mockResolvedValue([]),
    };

    productService = new ProductService(mockRepository, searchIndex);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createProduct', () => {
    it('should create product and update search index', async () => {
      await productService.createProduct('P101', {
        name: 'Laptop',
        description: 'Gaming',
        price: 70000,
        stock: 20,
      });

      expect(mockRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'P101',
          name: 'Laptop',
          status: 'active',
        })
      );
      expect(searchIndex.get('P101')).toMatchObject({ name: 'Laptop', price: 70000 });
    });
  });

  describe('updateProduct', () => {
    it('should update product and sync search index', async () => {
      const updatedProduct = {
        id: 'P101',
        name: 'Laptop',
        description: 'Gaming',
        price: 65000,
        stock: 15,
        get: jest.fn().mockReturnValue({
          id: 'P101', name: 'Laptop', description: 'Gaming', price: 65000, stock: 15,
        }),
      };
      mockRepository.update.mockResolvedValue(updatedProduct);

      await productService.updateProduct('P101', { price: 65000 });

      expect(mockRepository.update).toHaveBeenCalledWith('P101', { price: 65000 });
      expect(searchIndex.get('P101')).toMatchObject({ price: 65000 });
    });

    it('should create product if not found during update', async () => {
      mockRepository.update.mockResolvedValue(null);

      await productService.updateProduct('P101', {
        name: 'Laptop',
        price: 70000,
        stock: 20,
      });

      expect(mockRepository.create).toHaveBeenCalled();
      expect(searchIndex.get('P101')).not.toBeNull();
    });
  });

  describe('deleteProduct', () => {
    it('should soft-delete and remove from search index', async () => {
      searchIndex.upsert('P101', { name: 'Laptop', description: '', price: 70000, stock: 20 });

      await productService.deleteProduct('P101');

      expect(mockRepository.softDelete).toHaveBeenCalledWith('P101');
      expect(searchIndex.get('P101')).toBeNull();
    });
  });

  describe('rebuildSearchIndex', () => {
    it('should rebuild index from active products', async () => {
      mockRepository.findAllActive.mockResolvedValue([
        { id: 'P101', name: 'Laptop', description: 'Gaming', price: 70000, stock: 20 },
        { id: 'P102', name: 'Mouse', description: 'Wireless', price: 2500, stock: 100 },
      ]);

      await productService.rebuildSearchIndex();

      expect(searchIndex.size()).toBe(2);
      expect(searchIndex.get('P101').name).toBe('Laptop');
      expect(searchIndex.get('P102').name).toBe('Mouse');
    });
  });
});
