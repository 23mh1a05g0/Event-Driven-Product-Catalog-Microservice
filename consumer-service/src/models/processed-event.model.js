'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * ProcessedEvent model — maps to the `processed_events` table.
 * Used for idempotency: prevents duplicate event processing.
 */
const ProcessedEvent = sequelize.define('ProcessedEvent', {
  event_id: {
    type: DataTypes.STRING(50),
    primaryKey: true,
    allowNull: false,
    comment: 'Unique event identifier (UUID)',
  },
  processed_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    comment: 'Timestamp when the event was processed',
  },
}, {
  tableName: 'processed_events',
  timestamps: false,
});

module.exports = ProcessedEvent;
