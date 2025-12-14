const jwt = require('jsonwebtoken');
const logger = require('../../../shared/logger');

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    logger.warn('No token provided', 'User-Service');
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      logger.warn(`Token verification failed: ${err.message}`, 'User-Service');
      if (err.name === 'TokenExpiredError') {
        return res.status(403).json({ message: 'Token has expired. Please log in again.' });
      } else if (err.name === 'JsonWebTokenError') {
        return res.status(403).json({ message: 'Invalid token signature. Please log in again.' });
      } else {
        return res.status(403).json({ message: 'Invalid or expired token. Please log in again.' });
      }
    }
    
    req.user = user;
    next();
  });
};

// Admin authorization middleware
const authorizeAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    logger.warn(`Unauthorized access attempt by user ${req.user.username} with role ${req.user.role}`, 'User-Service');
    return res.status(403).json({ message: 'Admin access required' });
  }
  
  next();
};

module.exports = {
  authenticateToken,
  authorizeAdmin
};