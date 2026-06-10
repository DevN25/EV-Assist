const express = require('express');
const router = express.Router();

const TripController = require('../controllers/TripController');
const validateRequest = require('../middleware/validateRequest');
const { tripPlanningValidation, telemetryUpdateValidation } = require('../validators/trips');
const authMiddleware = require('../middleware/authMiddleware');

// Route Registry
router.post('/plan', authMiddleware, validateRequest(tripPlanningValidation), TripController.createTripPlan);
router.get('/analytics', authMiddleware, TripController.getAnalytics);
router.post('/simulate-step', authMiddleware, TripController.simulateStep);
router.post('/evaluated-options', authMiddleware, TripController.getEvaluatedOptions);
router.post('/suggest-venues', authMiddleware, TripController.suggestVenues);

// Saved & History Routes
router.get('/saved', authMiddleware, TripController.getSavedTrips);
router.get('/recent', authMiddleware, TripController.getRecentTrips);
router.get('/frequent', authMiddleware, TripController.getFrequentTrips);
router.put('/:id/save', authMiddleware, TripController.toggleSaveTrip);

router.put('/:id/replan', authMiddleware, validateRequest(telemetryUpdateValidation), TripController.replanTrip);
router.get('/:id', authMiddleware, TripController.getTripDetails);

module.exports = router;
