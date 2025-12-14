const express = require('express');
const socketRoutes = require('./socket.routes');

const router = express.Router();

// Mount socket routes
router.use('/', socketRoutes);

module.exports = router;