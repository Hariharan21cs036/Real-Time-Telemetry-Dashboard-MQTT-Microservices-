const express = require('express');
const { proxyToSocketService } = require('../controllers/socket.controller');

const router = express.Router();

// Proxy all socket requests to Socket Service
router.all('*', proxyToSocketService);

module.exports = router;