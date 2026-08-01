'use strict';

const { Router } = require('express');
const healthController = require('../controllers/health.controller');

const router = Router();

router.get('/health', healthController.healthCheck.bind(healthController));
router.get('/metrics', healthController.getMetrics.bind(healthController));

module.exports = router;
