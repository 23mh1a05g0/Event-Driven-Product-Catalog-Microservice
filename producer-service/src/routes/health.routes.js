'use strict';

const { Router } = require('express');
const healthController = require('../controllers/health.controller');

const router = Router();

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Service health check
 *     description: Returns the health status of the producer service and its dependencies.
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     service:
 *                       type: string
 *                     status:
 *                       type: string
 *                       enum: [healthy, degraded]
 *                     uptime:
 *                       type: integer
 *                     dependencies:
 *                       type: object
 *       503:
 *         description: Service is degraded
 */
router.get('/health', healthController.healthCheck.bind(healthController));

/**
 * @swagger
 * /api/metrics:
 *   get:
 *     summary: Service metrics
 *     description: Returns operational metrics for the producer service.
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Metrics retrieved successfully
 */
router.get('/metrics', healthController.getMetrics.bind(healthController));

module.exports = router;
