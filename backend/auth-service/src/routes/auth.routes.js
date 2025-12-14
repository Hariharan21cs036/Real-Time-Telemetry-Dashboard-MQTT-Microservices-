const express = require('express');
const { validateRegistrationData, validateLoginData } = require('../middlewares/validation.middleware');
const { register, login, verifyToken, healthCheck } = require('../controllers/auth.controller');

const router = express.Router();

// Register endpoint
router.post('/register', validateRegistrationData, register);

// Login endpoint
router.post('/login', validateLoginData, login);

// Verify token endpoint
router.post('/verify-token', verifyToken);

// Health check endpoint
router.get('/', healthCheck);

module.exports = router;