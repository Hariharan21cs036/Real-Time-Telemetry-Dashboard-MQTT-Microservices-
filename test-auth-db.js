const { Sequelize } = require('sequelize');
require('dotenv').config({ path: './backend/.env' });

async function testAuthDb() {
  try {
    console.log('Testing auth service database connection...');
    console.log('POSTGRES_URL:', process.env.POSTGRES_URL);
    
    // Create a new Sequelize instance with the NileDB configuration
    const sequelize = new Sequelize(process.env.POSTGRES_URL, {
      logging: false
    });
    
    // Test the connection
    await sequelize.authenticate();
    console.log('Connection has been established successfully.');
    
    // Try to sync a simple model without dropping existing tables
    const User = sequelize.define('TestUser', {
      name: {
        type: Sequelize.STRING,
        allowNull: false
      }
    });
    
    await User.sync({ force: false });
    console.log('Model synced successfully.');
    
    await sequelize.close();
    console.log('Database test completed successfully.');
  } catch (error) {
    console.error('Unable to connect to the database:', error.message);
  }
}

testAuthDb();