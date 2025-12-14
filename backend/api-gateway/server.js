const express = require('express');
const cors = require('cors');
const fs = require('fs');
require('dotenv').config();

// Import shared logger
const logger = require('../shared/logger');

const app = express();
const PORT = process.env.API_GATEWAY_PORT || 3000;

// Service URLs
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || `http://localhost:${process.env.AUTH_SERVICE_PORT || 3001}`;
const USER_SERVICE_URL = process.env.USER_SERVICE_URL || `http://localhost:${process.env.USER_SERVICE_PORT || 3002}`;
const SOCKET_SERVICE_URL = process.env.SOCKET_SERVICE_URL || `http://localhost:${process.env.SOCKET_SERVICE_PORT || 3004}`;
// MQTT Service doesn't have a web server, so we don't need to proxy to it directly

// Store service URLs in app locals for controllers to access
app.locals.AUTH_SERVICE_URL = AUTH_SERVICE_URL;
app.locals.USER_SERVICE_URL = USER_SERVICE_URL;
app.locals.SOCKET_SERVICE_URL = SOCKET_SERVICE_URL;

// #region agent log helper
const DEBUG_LOG_PATH = 'c:\\Users\\Administrator\\Documents\\Projects\\.cursor\\debug.log';
const emitDebugLog = (payload) => {
  try {
    fs.appendFileSync(
      DEBUG_LOG_PATH,
      JSON.stringify({ sessionId: 'debug-session', runId: 'run1', ...payload, timestamp: Date.now() }) + '\n'
    );
  } catch (e) {
    // swallow logging errors
  }
};
// #endregion

// Middleware
app.use(cors());

// Add body parsing middleware with larger limits and better error handling
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Add error handling middleware for body parsing
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    logger.error(`Bad JSON request body: ${error.message}`, 'API-Gateway');
    return res.status(400).json({ message: 'Invalid JSON in request body' });
  }
  next();
});

// Request logging
app.use((req, res, next) => {
  logger.info(`Incoming request: ${req.method} ${req.url}`, 'API-Gateway');
  next();
});

// Import routes
const routes = require('./src/routes');

// Use routes
app.use('/', routes);

// Start Server
app.listen(PORT, () => {
  logger.info(`API Gateway running on port ${PORT}`, 'API-Gateway');

  // Test connectivity to services after a delay to allow them to start
  setTimeout(() => {
    testConnectivity();
  }, 5000); // Wait 5 seconds before testing connectivity
});

function testConnectivity() {
  const axios = require('axios');
  const axiosConfig = { timeout: 5000 };

  // Test Auth Service
  // #region agent log
  emitDebugLog({ hypothesisId: 'H1', location: 'api-gateway/server.js:108', message: 'Testing Auth connectivity', data: { url: AUTH_SERVICE_URL } });
  // #endregion
  axios.get(`${AUTH_SERVICE_URL}/`, axiosConfig)
    .then(response => logger.info(`Auth Service Online: ${response.status}`, 'API-Gateway'))
    .catch(err => {
      // #region agent log
      emitDebugLog({ hypothesisId: 'H1', location: 'api-gateway/server.js:111', message: 'Auth connectivity failed', data: { error: err?.message, url: AUTH_SERVICE_URL } });
      // #endregion
      logger.warn(`Auth Service Offline: ${err.message}`, 'API-Gateway');
    });

  // Test User Service
  // #region agent log
  emitDebugLog({ hypothesisId: 'H1', location: 'api-gateway/server.js:114', message: 'Testing User connectivity', data: { url: USER_SERVICE_URL } });
  // #endregion
  axios.get(`${USER_SERVICE_URL}/`, axiosConfig)
    .then(response => logger.info(`User Service Online: ${response.status}`, 'API-Gateway'))
    .catch(err => {
      // #region agent log
      emitDebugLog({ hypothesisId: 'H1', location: 'api-gateway/server.js:117', message: 'User connectivity failed', data: { error: err?.message, url: USER_SERVICE_URL } });
      // #endregion
      logger.warn(`User Service Offline: ${err.message}`, 'API-Gateway');
    });

  // Test Socket Service
  axios.get(`${SOCKET_SERVICE_URL}/health`, axiosConfig)
    .then(response => logger.info(`Socket Service Online: ${response.status}`, 'API-Gateway'))
    .catch(err => logger.warn(`Socket Service Offline: ${err.message}`, 'API-Gateway'));
}