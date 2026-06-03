const express = require('express');
const router = express.Router();

const PreferenceController = require('../controllers/PreferenceController');
const validateRequest = require('../middleware/validateRequest');
const { updatePreferenceValidation, addDestinationValidation } = require('../validators/preferences');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/', authMiddleware, PreferenceController.getPreferences);
router.put('/', authMiddleware, validateRequest(updatePreferenceValidation), PreferenceController.updatePreferences);
router.post('/destinations', authMiddleware, validateRequest(addDestinationValidation), PreferenceController.addDestination);
router.delete('/destinations/:destId', authMiddleware, PreferenceController.removeDestination);

module.exports = router;
