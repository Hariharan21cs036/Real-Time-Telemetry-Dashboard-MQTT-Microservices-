const { Sequelize, DataTypes } = require('sequelize');
require('dotenv').config();

// Database setup
const sequelize = new Sequelize(process.env.POSTGRES_URL, {
  logging: false
});

// Import User model
const User = require('./models/User')(sequelize, DataTypes);

// Create admin user
async function createAdminUser() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully');
    
    // Sync models
    await sequelize.sync();
    
    // Check if admin user already exists
    const existingAdmin = await User.findOne({
      where: {
        role: 'admin'
      }
    });
    
    if (existingAdmin) {
      console.log('Admin user already exists');
      return;
    }
    
    // Create admin user
    const adminUser = await User.create({
      username: 'admin',
      email: 'admin@example.com',
      password: '$2a$10$rzbdQRJ0FvwMMbhNDH/FouLTDvDdW.09J9B8zvmFGVZpD.zhQydkG', // password: admin123
      role: 'admin'
    });
    
    console.log('Admin user created successfully:');
    console.log(`Username: ${adminUser.username}`);
    console.log(`Email: ${adminUser.email}`);
    console.log(`Role: ${adminUser.role}`);
    console.log('Password: admin123');
    
  } catch (error) {
    console.error('Error creating admin user:', error.message);
  } finally {
    await sequelize.close();
  }
}

createAdminUser();