'use strict';

const { SearchIndex } = require('../../consumer-service/src/search/search-index');

describe('SearchIndex', () => {
  let searchIndex;

  beforeEach(() => {
    searchIndex = new SearchIndex();
  });

  describe('upsert', () => {
    it('should add a product to the index', () => {
      searchIndex.upsert('P101', {
        name: 'Laptop',
        description: 'Gaming Laptop',
        price: 70000,
        stock: 20,
      });

      expect(searchIndex.size()).toBe(1);
      expect(searchIndex.get('P101')).toMatchObject({
        name: 'Laptop',
        price: 70000,
      });
    });

    it('should update an existing product', () => {
      searchIndex.upsert('P101', {
        name: 'Laptop',
        description: 'Gaming',
        price: 70000,
        stock: 20,
      });

      searchIndex.upsert('P101', {
        name: 'Laptop Pro',
        description: 'Gaming Pro',
        price: 65000,
        stock: 15,
      });

      expect(searchIndex.size()).toBe(1);
      expect(searchIndex.get('P101').name).toBe('Laptop Pro');
      expect(searchIndex.get('P101').price).toBe(65000);
    });
  });

  describe('remove', () => {
    it('should remove a product from the index', () => {
      searchIndex.upsert('P101', { name: 'Laptop', description: '', price: 70000, stock: 20 });
      searchIndex.remove('P101');

      expect(searchIndex.size()).toBe(0);
      expect(searchIndex.get('P101')).toBeNull();
    });

    it('should return false when removing non-existent product', () => {
      const result = searchIndex.remove('P999');
      expect(result).toBe(false);
    });
  });

  describe('search', () => {
    beforeEach(() => {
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
    });

    it('should search by product name', () => {
      const results = searchIndex.search('laptop');
      expect(results).toHaveLength(1);
      expect(results[0].product_id).toBe('P101');
    });

    it('should search by description', () => {
      const results = searchIndex.search('ergonomic');
      expect(results).toHaveLength(1);
      expect(results[0].product_id).toBe('P102');
    });

    it('should be case-insensitive', () => {
      const results = searchIndex.search('LAPTOP');
      expect(results).toHaveLength(1);
    });

    it('should return multiple matches', () => {
      const results = searchIndex.search('gaming');
      expect(results).toHaveLength(2);
    });

    it('should return empty array for no matches', () => {
      const results = searchIndex.search('smartphone');
      expect(results).toHaveLength(0);
    });

    it('should return empty array for empty query', () => {
      const results = searchIndex.search('');
      expect(results).toHaveLength(0);
    });

    it('should return empty array for null query', () => {
      const results = searchIndex.search(null);
      expect(results).toHaveLength(0);
    });

    it('should include all product fields in results', () => {
      const results = searchIndex.search('laptop');
      expect(results[0]).toHaveProperty('product_id');
      expect(results[0]).toHaveProperty('name');
      expect(results[0]).toHaveProperty('description');
      expect(results[0]).toHaveProperty('price');
      expect(results[0]).toHaveProperty('stock');
    });
  });

  describe('clear', () => {
    it('should clear the entire index', () => {
      searchIndex.upsert('P101', { name: 'A', description: '', price: 1, stock: 1 });
      searchIndex.upsert('P102', { name: 'B', description: '', price: 2, stock: 2 });

      searchIndex.clear();
      expect(searchIndex.size()).toBe(0);
    });
  });
});
