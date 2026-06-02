const express = require('express');
const router = express.Router();

const VehicleController = require('../controllers/VehicleController');
const validateRequest = require('../middleware/validateRequest');
const { vehicleCreationValidation } = require('../validators/vehicles');
const authMiddleware = require('../middleware/authMiddleware');

// Route Registry
router.post('/', authMiddleware, validateRequest(vehicleCreationValidation), VehicleController.addVehicle);
router.put('/:id', authMiddleware, VehicleController.updateVehicle); 
router.get('/:id', authMiddleware, VehicleController.getVehicle);

module.exports = router;
