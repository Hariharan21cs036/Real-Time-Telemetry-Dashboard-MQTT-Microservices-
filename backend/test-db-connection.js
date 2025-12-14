const { Sequelize } = require('sequelize');
require('dotenv').config({ path: './user-service/.env' });

console.log('Testing database connection...');

// Database setup - Updated to use NileDB
const sequelize = new Sequelize(process.env.POSTGRES_URL, {
  logging: false
});

async function testConnection() {
  try {
    console.log('Attempting to connect to database...');
    console.log('Database URL:', process.env.POSTGRES_URL);
    
    await sequelize.authenticate();
    console.log('Database connection established successfully');
    
    // Test a simple query
    const result = await sequelize.query('SELECT 1+1 AS result');
    console.log('Simple query result:', result[0]);
    
    console.log('Database test completed successfully');
  } catch (error) {
    console.error('Unable to connect to the database:', error.message);
    console.error('Error stack:', error.stack);
  } finally {
    await sequelize.close();
  }
}

testConnection();