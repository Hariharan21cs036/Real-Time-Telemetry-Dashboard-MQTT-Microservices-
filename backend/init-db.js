#!/usr/bin/env node

/**
 * Script to initialize the database and create all required tables
 */

require('dotenv').config();
const { Sequelize, DataTypes } = require('sequelize');

// Import the database configuration
const sequelize = require('./config/db');

// Import models
const userModel = require('./models/User');
const roleModel = require('./models/Role');
const sessionModel = require('./models/Session');
const telemetryLogModel = require('./models/TelemetryLog');

// Initialize models
const User = userModel(sequelize, DataTypes);
const Role = roleModel(sequelize, DataTypes);
const Session = sessionModel(sequelize, DataTypes);
const TelemetryLog = telemetryLogModel(sequelize, DataTypes);

// Define associations
User.hasMany(Session, { foreignKey: 'userId' });
Session.belongsTo(User, { foreignKey: 'userId' });

async function initDatabase() {
  try {
    console.log('Connecting to database...');
    
    // Test the connection
    await sequelize.authenticate();
    console.log('Connection has been established successfully.');
    
    // Sync all models to create tables (handle NileDB limitations)
    console.log('Creating tables...');
    
    // Sync each model with force: false to avoid ALTER TABLE issues
    await User.sync({ force: false });
    console.log('User table created successfully!');
    
    await Role.sync({ force: false });
    console.log('Role table created successfully!');
    
    await Session.sync({ force: false });
    console.log('Session table created successfully!');
    
    await TelemetryLog.sync({ force: false });
    console.log('TelemetryLog table created successfully!');
    
    // Create default roles if they don't exist
    // Handle NileDB limitation: CREATE FUNCTION is not supported
    console.log('Creating default roles...');
    try {
      const adminRole = await Role.findOrCreate({
        where: { name: 'admin' },
        defaults: { name: 'admin' }
      });
      
      const userRole = await Role.findOrCreate({
        where: { name: 'user' },
        defaults: { name: 'user' }
      });
      console.log('Default roles created!');
    } catch (roleError) {
      console.log('Note: Could not create default roles due to database limitations. You may need to create them manually.');
      console.log('This is a known limitation with NileDB that does not support certain operations.');
    }
    
    console.log('Database initialization completed successfully!');
  } catch (error) {
    console.error('Error initializing database:', error.message);
  } finally {
    await sequelize.close();
  }
}

// Run the initialization
if (require.main === module) {
  initDatabase();
}

module.exports = {
  sequelize,
  User,
  Role,
  Session,
  TelemetryLog
};