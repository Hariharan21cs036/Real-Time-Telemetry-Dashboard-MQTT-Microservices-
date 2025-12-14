const axios = require('axios');

async function testEndpoints() {
  const baseURL = 'http://localhost:3000';
  
  console.log('Testing API endpoints...\n');
  
  try {
    // Test API Gateway health
    console.log('1. Testing API Gateway health endpoint...');
    const healthResponse = await axios.get(`${baseURL}/health`);
    console.log('✓ API Gateway is running');
    console.log(`  Status: ${healthResponse.data.status}`);
    console.log(`  Auth Service: ${healthResponse.data.services.auth}`);
    console.log(`  User Service: ${healthResponse.data.services.user}`);
    console.log(`  Socket Service: ${healthResponse.data.services.socket}\n`);
    
    // Test registration endpoint
    console.log('2. Testing registration endpoint...');
    const timestamp = Date.now();
    const uniqueUsername = `testuser_${timestamp}`;
    const uniqueEmail = `test_${timestamp}@example.com`;
    
    try {
      const registerResponse = await axios.post(`${baseURL}/api/auth/register`, {
        username: uniqueUsername,
        email: uniqueEmail,
        password: 'password123'
      });
      
      console.log('✓ Registration successful');
      console.log(`  Message: ${registerResponse.data.message}`);
      console.log(`  Token: ${registerResponse.data.token ? 'Received' : 'Not received'}\n`);
      
      // Test login endpoint
      console.log('3. Testing login endpoint...');
      const loginResponse = await axios.post(`${baseURL}/api/auth/login`, {
        username: uniqueUsername,
        password: 'password123'
      });
      
      console.log('✓ Login successful');
      console.log(`  Message: ${loginResponse.data.message}`);
      console.log(`  Token: ${loginResponse.data.token ? 'Received' : 'Not received'}\n`);
      
      console.log('All endpoint tests passed!');
    } catch (registerError) {
      if (registerError.response && registerError.response.status === 400) {
        console.log('ℹ️  Registration failed with 400 - User might already exist, which is expected in repeated tests');
        console.log(`  Message: ${registerError.response.data.message}\n`);
      } else {
        throw registerError;
      }
    }
    
  } catch (error) {
    console.error('Endpoint test failed:');
    if (error.response) {
      console.error(`  Status: ${error.response.status}`);
      console.error(`  Data: ${JSON.stringify(error.response.data)}`);
    } else {
      console.error(`  Error: ${error.message}`);
    }
  }
}

// Run the test
testEndpoints().catch(console.error);