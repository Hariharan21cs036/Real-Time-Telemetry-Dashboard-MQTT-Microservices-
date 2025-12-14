const axios = require('axios');
const logger = require('../../../shared/logger');

// Proxy request to Auth Service
const proxyToAuthService = async (req, res) => {
  try {
    const { AUTH_SERVICE_URL } = req.app.locals;
    const path = req.originalUrl.replace('/api/auth', '');
    
    logger.info(`=== AUTH PROXY DEBUG INFO ===`, 'API-Gateway');
    logger.info(`Original URL: ${req.originalUrl}`, 'API-Gateway');
    logger.info(`Method: ${req.method}`, 'API-Gateway');
    logger.info(`Constructed path: ${path}`, 'API-Gateway');
    logger.info(`Auth Service URL: ${AUTH_SERVICE_URL}`, 'API-Gateway');
    logger.info(`Full target URL: ${AUTH_SERVICE_URL}${path}`, 'API-Gateway');
    logger.info(`Request body: ${JSON.stringify(req.body)}`, 'API-Gateway');
    logger.info(`Request headers: ${JSON.stringify(req.headers)}`, 'API-Gateway');
    logger.info(`========================`, 'API-Gateway');
    
    // Prepare headers, removing hop-by-hop headers that shouldn't be forwarded
    const headers = { ...req.headers };
    delete headers['host'];
    delete headers['connection'];
    delete headers['upgrade'];
    delete headers['transfer-encoding'];
    
    logger.info(`Forwarding headers: ${JSON.stringify(headers)}`, 'API-Gateway');
    
    const config = {
      method: req.method,
      url: `${AUTH_SERVICE_URL}${path}`,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      },
      timeout: 10000, // Increase timeout to 10 seconds
      validateStatus: function (status) {
        // Don't treat any status codes as errors - we want to forward all responses
        return status >= 200 && status < 600;
      }
    };
    
    // Add body data only for methods that support it
    if (['POST', 'PUT', 'PATCH'].includes(req.method.toUpperCase())) {
      config.data = req.body;
      logger.info(`Forwarding body: ${JSON.stringify(req.body)}`, 'API-Gateway');
    }
    
    const response = await axios(config);
    
    logger.info(`Received response from Auth Service: ${response.status}`, 'API-Gateway');
    res.status(response.status).json(response.data);
  } catch (error) {
    logger.error(`Auth Service Proxy Error: ${error.message}`, 'API-Gateway');
    logger.error(`Error stack: ${error.stack}`, 'API-Gateway');
    res.status(500).json({ message: 'Auth Service Unavailable' });
  }
};

module.exports = {
  proxyToAuthService
};