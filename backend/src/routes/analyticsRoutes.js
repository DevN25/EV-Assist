const express = require('express');
const router = express.Router();

const AnalyticsController = require('../controllers/AnalyticsController');
const validateRequest = require('../middleware/validateRequest');
const { dashboardQueryValidation } = require('../validators/analytics');
const authMiddleware = require('../middleware/authMiddleware');

// Route Registry
router.get('/dashboard', authMiddleware, validateRequest(dashboardQueryValidation), AnalyticsController.getDashboardSummary);
router.get('/trips/:id', authMiddleware, AnalyticsController.getTripAnalytics);

module.exports = router;
