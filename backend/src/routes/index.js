const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const tripRoutes = require('./tripRoutes');
const vehicleRoutes = require('./vehicleRoutes');
const analyticsRoutes = require('./analyticsRoutes');

// Master API Registry
router.use('/auth', authRoutes);
router.use('/trips', tripRoutes);
router.use('/vehicles', vehicleRoutes);
router.use('/analytics', analyticsRoutes);

module.exports = router;
