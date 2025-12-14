const express = require('express');
const { proxyToUserService } = require('../controllers/user.controller');

const router = express.Router();

// Proxy all user requests to User Service
router.all('*', proxyToUserService);

module.exports = router;