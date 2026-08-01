'use strict';

const { Router } = require('express');
const searchRoutes = require('./search.routes');
const healthRoutes = require('./health.routes');

const router = Router();

router.use('/products', searchRoutes);
router.use('/', healthRoutes);

module.exports = router;
