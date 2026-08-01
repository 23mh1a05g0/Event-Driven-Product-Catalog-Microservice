'use strict';

const { Router } = require('express');
const searchController = require('../controllers/search.controller');

const router = Router();

/**
 * GET /api/products/search?q=<query>
 * Searches products by name and description in the in-memory index.
 */
router.get('/search', searchController.search.bind(searchController));

module.exports = router;
