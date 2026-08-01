'use strict';

const productRepository = require('../repositories/product.repository');
const searchIndex = require('../search/search-index');
const logger = require('../utils/logger');
const { PRODUCT_STATUS } = require('../config/constants');

/**
 * Product Service — Service Layer.
 * Contains business logic for product CRUD operations.
 */
class ProductService {
  constructor(repository, index) {
    this.repository = repository;
    this.searchIndex = index;
  }

  /**
   * Handles ProductCreated event.
   * Inserts the product with 'active' status and updates the search index.
   */
  async createProduct(productId, payload) {
    const productData = {
      id: productId,
      name: payload.name,
      description: payload.description || '',
      price: payload.price,
      stock: payload.stock,
      status: PRODUCT_STATUS.ACTIVE,
    };

    await this.repository.create(productData);

    /* Update search index */
    this.searchIndex.upsert(productId, {
      name: productData.name,
      description: productData.description,
      price: productData.price,
      stock: productData.stock,
    });

    logger.info('Product created and indexed', { productId });
  }

  /**
   * Handles ProductUpdated event.
   * Updates only changed fields and syncs the search index.
   */
  async updateProduct(productId, payload) {
    /* Update only fields provided in the payload */
    const updatedProduct = await this.repository.update(productId, payload);

    if (!updatedProduct) {
      logger.warn('Product not found for update — creating instead', { productId });
      /* If product doesn't exist, create it with available data */
      const productData = {
        id: productId,
        name: payload.name || 'Unknown',
        description: payload.description || '',
        price: payload.price || 0,
        stock: payload.stock || 0,
        status: PRODUCT_STATUS.ACTIVE,
      };
      await this.repository.create(productData);
      this.searchIndex.upsert(productId, productData);
      return;
    }

    /* Sync search index with full product data */
    const productPlain = updatedProduct.get ? updatedProduct.get({ plain: true }) : updatedProduct;
    this.searchIndex.upsert(productId, {
      name: productPlain.name,
      description: productPlain.description || '',
      price: parseFloat(productPlain.price),
      stock: productPlain.stock,
    });

    logger.info('Product updated and search index synced', { productId });
  }

  /**
   * Handles ProductDeleted event.
   * Performs logical delete and removes from search index.
   */
  async deleteProduct(productId) {
    await this.repository.softDelete(productId);
    this.searchIndex.remove(productId);
    logger.info('Product soft-deleted and removed from index', { productId });
  }

  /**
   * Rebuilds the in-memory search index from the database.
   * Called on service startup.
   */
  async rebuildSearchIndex() {
    const products = await this.repository.findAllActive();

    this.searchIndex.clear();
    for (const product of products) {
      this.searchIndex.upsert(product.id, {
        name: product.name,
        description: product.description || '',
        price: parseFloat(product.price),
        stock: product.stock,
      });
    }

    logger.info('Search index rebuilt from database', { productsIndexed: products.length });
  }
}

module.exports = new ProductService(productRepository, searchIndex);
module.exports.ProductService = ProductService;
