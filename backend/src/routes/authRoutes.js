const express = require('express');
const router = express.Router();

const AuthController = require('../controllers/AuthController');
const validateRequest = require('../middleware/validateRequest');
const { registerValidation, loginValidation } = require('../validators/auth');
const authMiddleware = require('../middleware/authMiddleware');

// Route Registry
router.post('/register', validateRequest(registerValidation), AuthController.register);
router.post('/login', validateRequest(loginValidation), AuthController.login);
router.get('/profile', authMiddleware, AuthController.getProfile);

module.exports = router;
