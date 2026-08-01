'use strict';

const searchIndex = require('../search/search-index');
const { sendSuccess } = require('../utils/response');
const { HTTP_STATUS, MESSAGES } = require('../config/constants');

/**
 * Search Controller.
 * Handles search requests against the in-memory index.
 */
class SearchController {
  /**
   * GET /api/products/search?q=<query>
   */
  async search(req, res, _next) {
    const query = req.query.q || '';

    const results = searchIndex.search(query);

    const message = results.length > 0 ? MESSAGES.SEARCH_SUCCESS : MESSAGES.NO_RESULTS;

    return sendSuccess(res, HTTP_STATUS.OK, message, {
      query,
      count: results.length,
      products: results,
    });
  }
}

module.exports = new SearchController();
