const express = require('express');
const router = express.Router();
const { getUrlAnalytics, getOverviewAnalytics } = require('../controllers/analyticsController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

// User aggregate overview analytics (must be placed before /:id)
router.get('/overview', protect, getOverviewAnalytics);
router.get('/', protect, getOverviewAnalytics);

// Single URL detailed analytics
router.get('/:id', optionalAuth, getUrlAnalytics);

module.exports = router;
