const express = require('express');
const { proxyToAuthService } = require('../controllers/auth.controller');

const router = express.Router();

// Proxy all auth requests to Auth Service
router.all('*', proxyToAuthService);

module.exports = router;