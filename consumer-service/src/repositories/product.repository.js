'use strict';

const Product = require('../models/product.model');
const logger = require('../utils/logger');
const { DatabaseError } = require('../utils/errors');

/**
 * Product Repository — Repository Pattern.
 * Abstracts all database operations for the Product entity.
 */
class ProductRepository {
  constructor(model) {
    this.model = model;
  }

  /**
   * Creates a new product record.
   */
  async create(data) {
    try {
      const product = await this.model.create(data);
      logger.info('Product created in database', { productId: data.id });
      return product;
    } catch (error) {
      logger.error('Failed to create product', { productId: data.id, error: error.message });
      throw new DatabaseError(`Failed to create product: ${error.message}`);
    }
  }

  /**
   * Finds a product by its ID.
   */
  async findById(id) {
    try {
      return await this.model.findByPk(id);
    } catch (error) {
      logger.error('Failed to find product', { productId: id, error: error.message });
      throw new DatabaseError(`Failed to find product: ${error.message}`);
    }
  }

  /**
   * Updates specific fields of a product.
   */
  async update(id, data) {
    try {
      const [updatedCount] = await this.model.update(data, {
        where: { id },
      });

      if (updatedCount === 0) {
        logger.warn('No product found to update', { productId: id });
        return null;
      }

      const updatedProduct = await this.model.findByPk(id);
      logger.info('Product updated in database', { productId: id, fields: Object.keys(data) });
      return updatedProduct;
    } catch (error) {
      logger.error('Failed to update product', { productId: id, error: error.message });
      throw new DatabaseError(`Failed to update product: ${error.message}`);
    }
  }

  /**
   * Performs a logical delete — sets status to 'deleted'.
   */
  async softDelete(id) {
    try {
      const [updatedCount] = await this.model.update(
        { status: 'deleted' },
        { where: { id } }
      );

      if (updatedCount === 0) {
        logger.warn('No product found to delete', { productId: id });
        return null;
      }

      logger.info('Product soft-deleted in database', { productId: id });
      return true;
    } catch (error) {
      logger.error('Failed to soft-delete product', { productId: id, error: error.message });
      throw new DatabaseError(`Failed to delete product: ${error.message}`);
    }
  }

  /**
   * Retrieves all active products for search index rebuilding.
   */
  async findAllActive() {
    try {
      return await this.model.findAll({
        where: { status: 'active' },
        raw: true,
      });
    } catch (error) {
      logger.error('Failed to fetch active products', { error: error.message });
      throw new DatabaseError(`Failed to fetch products: ${error.message}`);
    }
  }
}

/* Default instance with injected model */
module.exports = new ProductRepository(Product);
module.exports.ProductRepository = ProductRepository;
