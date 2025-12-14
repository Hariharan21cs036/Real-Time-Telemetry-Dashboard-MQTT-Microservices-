const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Add global error handlers
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Import shared logger
const logger = require('../shared/logger');

// Log environment variables for debugging
logger.info(`AUTH_SERVICE_PORT: ${process.env.AUTH_SERVICE_PORT}`, 'Auth-Service');
logger.info(`POSTGRES_URL: ${process.env.POSTGRES_URL}`, 'Auth-Service');
logger.info(`JWT_SECRET: ${process.env.JWT_SECRET ? 'Loaded' : 'Not found'}`, 'Auth-Service');

const app = express();
const PORT = process.env.AUTH_SERVICE_PORT || 3001;

// Middleware
app.use(cors());

// Add body parsing middleware with larger limits and better error handling
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Add request logging middleware
app.use((req, res, next) => {
  logger.info(`Incoming request: ${req.method} ${req.url}`, 'Auth-Service');
  next();
});

// Add error handling middleware for body parsing
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    logger.error(`Bad JSON request body: ${error.message}`, 'Auth-Service');
    return res.status(400).json({ message: 'Invalid JSON in request body' });
  }
  next();
});

// Import routes
const routes = require('./src/routes');

// Use routes
app.use('/', routes);

// Helper function to start the server
function startServer() {
  const server = app.listen(PORT, () => {
    logger.info(`Auth Service running on port ${PORT}`, 'Auth-Service');
  });
  
  // Log startup information
  logger.info(`Auth Service attempting to start on port ${PORT}`, 'Auth-Service');
  logger.info(`Using database URL: ${process.env.POSTGRES_URL}`, 'Auth-Service');
  
  // Handle server errors
  server.on('error', (err) => {
    logger.error(`Server error: ${err.message}`, 'Auth-Service');
  });
}

// Import database
const sequelize = require('./src/config/database');
const User = require('./src/models/User');

// Test database connection
logger.info('Attempting to connect to database...', 'Auth-Service');
sequelize.authenticate()
  .then(() => {
    logger.info('Database connection established successfully', 'Auth-Service');
    logger.info('Starting database model sync...', 'Auth-Service');
    
    // Add a timeout to the sync operation
    return Promise.race([
      sequelize.sync({ force: false }),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Database sync timeout')), 10000)
      )
    ]);
  })
  .then(() => {
    logger.info('Database models synced successfully', 'Auth-Service');
    logger.info('Starting server...', 'Auth-Service');
    startServer(); // Only start server after successful DB connection and sync
  })
  .catch(err => {
    logger.error(`Unable to connect to the database or sync models: ${err.message}`, 'Auth-Service');
    logger.error(`Database URL: ${process.env.POSTGRES_URL}`, 'Auth-Service');
    logger.error(`Error stack: ${err.stack}`, 'Auth-Service');
    // Even if DB connection fails, we'll still start the server for basic functionality
    logger.info('Starting server despite database error...', 'Auth-Service');
    startServer();
  });