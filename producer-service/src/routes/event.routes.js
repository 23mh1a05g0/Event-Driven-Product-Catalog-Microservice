'use strict';

const { Router } = require('express');
const eventController = require('../controllers/event.controller');

const router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     ProductEvent:
 *       type: object
 *       required:
 *         - event_type
 *         - product_id
 *         - payload
 *       properties:
 *         event_type:
 *           type: string
 *           enum: [ProductCreated, ProductUpdated, ProductDeleted]
 *           description: The type of product lifecycle event
 *         product_id:
 *           type: string
 *           description: Unique product identifier
 *           example: P101
 *         payload:
 *           type: object
 *           description: Event-specific data
 *           properties:
 *             name:
 *               type: string
 *               example: Laptop
 *             description:
 *               type: string
 *               example: Gaming Laptop
 *             price:
 *               type: number
 *               example: 70000
 *             stock:
 *               type: integer
 *               example: 20
 *     EventResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Event published successfully
 *         timestamp:
 *           type: string
 *           format: date-time
 *         data:
 *           type: object
 *           properties:
 *             event_id:
 *               type: string
 *               format: uuid
 *             event_type:
 *               type: string
 *             product_id:
 *               type: string
 *             timestamp:
 *               type: string
 *               format: date-time
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *         timestamp:
 *           type: string
 *           format: date-time
 *         errors:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               field:
 *                 type: string
 *               message:
 *                 type: string
 */

/**
 * @swagger
 * /api/products/events:
 *   post:
 *     summary: Publish a product lifecycle event
 *     description: Validates the event, enriches it with a UUID and timestamp, and publishes it to RabbitMQ.
 *     tags: [Events]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductEvent'
 *           examples:
 *             ProductCreated:
 *               summary: Create a product
 *               value:
 *                 event_type: ProductCreated
 *                 product_id: P101
 *                 payload:
 *                   name: Laptop
 *                   description: Gaming Laptop
 *                   price: 70000
 *                   stock: 20
 *             ProductUpdated:
 *               summary: Update a product
 *               value:
 *                 event_type: ProductUpdated
 *                 product_id: P101
 *                 payload:
 *                   price: 65000
 *                   stock: 15
 *             ProductDeleted:
 *               summary: Delete a product
 *               value:
 *                 event_type: ProductDeleted
 *                 product_id: P101
 *                 payload: {}
 *     responses:
 *       201:
 *         description: Event published successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventResponse'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       503:
 *         description: Message broker unavailable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/events', eventController.publishEvent.bind(eventController));

module.exports = router;
