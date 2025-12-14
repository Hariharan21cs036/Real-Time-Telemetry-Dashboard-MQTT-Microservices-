const express = require('express');
const authRoutes = require('./auth.routes');

const router = express.Router();

// Mount auth routes
router.use('/', authRoutes);

module.exports = router;