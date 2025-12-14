const { Sequelize } = require('sequelize');
require('dotenv').config();

// Database setup - Updated to use NileDB
const sequelize = new Sequelize(process.env.POSTGRES_URL, {
  logging: false
});

module.exports = sequelize;