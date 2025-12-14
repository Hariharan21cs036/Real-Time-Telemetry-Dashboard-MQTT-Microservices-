const express = require('express');
const { emitTelemetry, healthCheck } = require('../controllers/socket.controller');

const router = express.Router();

// Health check endpoint
router.get('/health', healthCheck);

// Endpoint to emit telemetry data to all clients
router.post('/emit-telemetry', (req, res, next) => {
  // We'll inject the io instance in the server.js file
  if (req.app.locals.io) {
    emitTelemetry(req.app.locals.io)(req, res, next);
  } else {
    res.status(500).json({ message: 'Socket.IO instance not available' });
  }
});

module.exports = router;