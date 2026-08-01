'use strict';

const { Router } = require('express');
const eventRoutes = require('./event.routes');
const healthRoutes = require('./health.routes');

const router = Router();

/* Mount route groups */
router.use('/products', eventRoutes);
router.use('/', healthRoutes);

module.exports = router;
