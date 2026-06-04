const express = require('express');
const router = express.Router();
const LocationController = require('../controllers/LocationController');

router.get('/search', LocationController.searchLocations);

module.exports = router;
