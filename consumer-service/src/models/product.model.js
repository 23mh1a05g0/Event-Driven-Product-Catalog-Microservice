'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * Product model — maps to the `products` MySQL table.
 */
const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.STRING(50),
    primaryKey: true,
    allowNull: false,
    comment: 'Unique product identifier (e.g., P101)',
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: 'Product name',
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Product description',
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: 'Product price',
  },
  stock: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Available stock quantity',
  },
  status: {
    type: DataTypes.ENUM('active', 'deleted'),
    allowNull: false,
    defaultValue: 'active',
    comment: 'Product status — logical deletion via "deleted"',
  },
}, {
  tableName: 'products',
  timestamps: true,
  underscored: true,
});

module.exports = Product;
