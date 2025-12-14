const axios = require('axios');
const logger = require('../../../shared/logger');

// Proxy request to User Service
const proxyToUserService = async (req, res) => {
  try {
    const { USER_SERVICE_URL } = req.app.locals;
    const path = req.originalUrl.replace('/api/users', '');
    
    logger.info(`Proxying request to User Service: ${req.method} ${req.originalUrl} -> ${USER_SERVICE_URL}${path}`, 'API-Gateway');
    logger.info(`Request body: ${JSON.stringify(req.body)}`, 'API-Gateway');
    logger.info(`Request headers: ${JSON.stringify(req.headers)}`, 'API-Gateway');
    
    // Prepare headers, removing hop-by-hop headers that shouldn't be forwarded
    const headers = { ...req.headers };
    delete headers['host'];
    delete headers['connection'];
    delete headers['upgrade'];
    delete headers['transfer-encoding'];
    
    logger.info(`Forwarding headers: ${JSON.stringify(headers)}`, 'API-Gateway');
    
    const config = {
      method: req.method,
      url: `${USER_SERVICE_URL}${path}`,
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
    
    logger.info(`Received response from User Service: ${response.status}`, 'API-Gateway');
    res.status(response.status).json(response.data);
  } catch (error) {
    logger.error(`User Service Proxy Error: ${error.message}`, 'API-Gateway');
    logger.error(`Error stack: ${error.stack}`, 'API-Gateway');
    
    // Provide more specific error messages
    if (error.code === 'ECONNREFUSED') {
      logger.error(`Connection refused to User Service at ${req.app.locals.USER_SERVICE_URL}. Is the service running?`, 'API-Gateway');
      return res.status(503).json({ 
        message: 'User Service is currently unavailable. Please ensure the service is running.' 
      });
    } else if (error.code === 'ENOTFOUND') {
      logger.error(`DNS lookup failed for User Service at ${req.app.locals.USER_SERVICE_URL}`, 'API-Gateway');
      return res.status(503).json({ 
        message: 'Could not connect to User Service. Please check the service URL configuration.' 
      });
    } else if (error.code === 'ECONNABORTED') {
      logger.error(`Connection timeout to User Service at ${req.app.locals.USER_SERVICE_URL}`, 'API-Gateway');
      return res.status(504).json({ 
        message: 'Connection to User Service timed out. Please try again later.' 
      });
    } else {
      return res.status(500).json({ 
        message: 'User Service Unavailable: ' + error.message 
      });
    }
  }
};

module.exports = {
  proxyToUserService
};