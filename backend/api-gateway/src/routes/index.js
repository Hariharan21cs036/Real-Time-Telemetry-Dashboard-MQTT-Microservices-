const express = require('express');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const socketRoutes = require('./socket.routes');

const router = express.Router();

// Mount routes
router.use('/api/auth', authRoutes);
router.use('/api/users', userRoutes);
router.use('/api/socket', socketRoutes);

// Health check
router.get('/', (req, res) => {
  res.status(200).json({ status: 'API Gateway is running' });
});

module.exports = router;