const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Use shared User model instead of defining our own
const User = require('../../../models/User')(sequelize, DataTypes);

module.exports = User;