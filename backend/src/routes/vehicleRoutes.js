const express = require('express');
const router = express.Router();

const VehicleController = require('../controllers/VehicleController');
const validateRequest = require('../middleware/validateRequest');
const { vehicleCreationValidation } = require('../validators/vehicles');
const authMiddleware = require('../middleware/authMiddleware');

// Route Registry
router.post('/', authMiddleware, validateRequest(vehicleCreationValidation), VehicleController.addVehicle);
router.get('/metadata', authMiddleware, VehicleController.getMetadata);
router.get('/', authMiddleware, VehicleController.getAllVehicles);
router.get('/:id', authMiddleware, VehicleController.getVehicle);
router.put('/:id', authMiddleware, VehicleController.updateVehicle); 
router.delete('/:id', authMiddleware, VehicleController.deleteVehicle);
router.put('/:id/default', authMiddleware, VehicleController.setDefaultVehicle);

module.exports = router;
