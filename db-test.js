const { Sequelize, DataTypes } = require('sequelize');
require('dotenv').config({ path: './backend/.env' });

async function testDatabase() {
  console.log('Testing database connection...\n');
  
  try {
    console.log('POSTGRES_URL:', process.env.POSTGRES_URL);
    
    // Create a new Sequelize instance with the NileDB configuration
    const sequelize = new Sequelize(process.env.POSTGRES_URL, {
      logging: false
    });
    
    // Test the connection
    await sequelize.authenticate();
    console.log('✓ Connection has been established successfully.\n');
    
    // Try to sync a simple model
    const TestUser = sequelize.define('TestUser', {
      name: {
        type: DataTypes.STRING,
        allowNull: false
      }
    });
    
    await TestUser.sync({ force: false });
    console.log('✓ Model synced successfully.\n');
    
    // Try to create a test record
    const testUser = await TestUser.create({
      name: 'Test User'
    });
    console.log('✓ Test record created successfully.');
    console.log(`  ID: ${testUser.id}`);
    console.log(`  Name: ${testUser.name}\n`);
    
    // Clean up
    await testUser.destroy();
    console.log('✓ Test record cleaned up.\n');
    
    await sequelize.close();
    console.log('✓ Database test completed successfully.');
    
  } catch (error) {
    console.error('✗ Unable to connect to the database:', error.message);
    if (error.stack) {
      console.error('Stack trace:', error.stack);
    }
  }
}

testDatabase();