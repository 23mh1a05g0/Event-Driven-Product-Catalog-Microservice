'use strict';

const logger = require('../utils/logger');

/**
 * In-Memory Search Index (HashMap).
 * Maintains a fast lookup structure for product search.
 * Per spec: "Never search MySQL."
 */
class SearchIndex {
  constructor() {
    /** @type {Map<string, {name: string, description: string, price: number, stock: number}>} */
    this.index = new Map();
  }

  /**
   * Adds or updates a product in the index.
   *
   * @param {string} productId - Product identifier.
   * @param {Object} data - Product data to index.
   */
  upsert(productId, data) {
    this.index.set(productId, {
      name: data.name || '',
      description: data.description || '',
      price: data.price || 0,
      stock: data.stock || 0,
    });

    logger.info('Search index updated', {
      productId,
      action: 'upsert',
      indexSize: this.index.size,
    });
  }

  /**
   * Removes a product from the index.
   *
   * @param {string} productId - Product identifier.
   */
  remove(productId) {
    const deleted = this.index.delete(productId);

    logger.info('Search index updated', {
      productId,
      action: 'remove',
      found: deleted,
      indexSize: this.index.size,
    });

    return deleted;
  }

  /**
   * Searches products by name or description (case-insensitive).
   *
   * @param {string} query - Search term.
   * @returns {Array<Object>} Matching products.
   */
  search(query) {
    if (!query || query.trim().length === 0) {
      return [];
    }

    const lowerQuery = query.toLowerCase().trim();
    const results = [];

    for (const [productId, data] of this.index.entries()) {
      const nameMatch = data.name.toLowerCase().includes(lowerQuery);
      const descMatch = data.description.toLowerCase().includes(lowerQuery);

      if (nameMatch || descMatch) {
        results.push({
          product_id: productId,
          name: data.name,
          description: data.description,
          price: data.price,
          stock: data.stock,
        });
      }
    }

    logger.debug('Search executed', {
      query,
      resultsCount: results.length,
      indexSize: this.index.size,
    });

    return results;
  }

  /**
   * Returns a specific product from the index.
   *
   * @param {string} productId - Product identifier.
   * @returns {Object|null} Product data or null.
   */
  get(productId) {
    return this.index.get(productId) || null;
  }

  /**
   * Returns the number of products in the index.
   */
  size() {
    return this.index.size;
  }

  /**
   * Clears the entire index.
   */
  clear() {
    this.index.clear();
    logger.info('Search index cleared');
  }
}

/* Singleton instance */
const searchIndex = new SearchIndex();

module.exports = searchIndex;
module.exports.SearchIndex = SearchIndex;
