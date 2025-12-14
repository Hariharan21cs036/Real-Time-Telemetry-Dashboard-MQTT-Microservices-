const axios = require('axios');

async function testAllServices() {
  console.log('Comprehensive Service Test\n');
  console.log('========================\n');
  
  // Test 1: API Gateway Health
  console.log('1. Testing API Gateway Health...\n');
  try {
    const healthResponse = await axios.get('http://localhost:3000/health');
    console.log('✓ API Gateway is running');
    console.log(`  Status: ${healthResponse.data.status}`);
    console.log(`  Services:`);
    console.log(`    Auth: ${healthResponse.data.services.auth}`);
    console.log(`    User: ${healthResponse.data.services.user}`);
    console.log(`    Socket: ${healthResponse.data.services.socket}\n`);
  } catch (error) {
    console.error('✗ API Gateway health check failed');
    console.error(`  Error: ${error.message}\n`);
    return;
  }
  
  // Test 2: Direct Auth Service Health
  console.log('2. Testing Auth Service Directly...\n');
  try {
    // Try to get the root endpoint (should return 404 but establish connection)
    await axios.get('http://localhost:3001/');
    console.log('✗ Auth Service responded to root endpoint (unexpected)');
  } catch (error) {
    if (error.response && error.response.status === 404) {
      console.log('✓ Auth Service is running (returned 404 for root endpoint as expected)');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('✗ Auth Service is not running (connection refused)');
      console.error(`  Error: ${error.message}\n`);
      return;
    } else {
      console.error('✗ Auth Service test failed');
      console.error(`  Error: ${error.message}\n`);
      return;
    }
  }
  
  // Test 3: Registration Endpoint
  console.log('\n3. Testing Registration Endpoint...\n');
  try {
    const timestamp = Date.now();
    const testData = {
      username: `testuser_${timestamp}`,
      email: `test_${timestamp}@example.com`,
      password: 'password123'
    };
    
    const registerResponse = await axios.post('http://localhost:3000/api/auth/register', testData);
    console.log('✓ Registration successful through API Gateway');
    console.log(`  Message: ${registerResponse.data.message}`);
    console.log(`  User: ${registerResponse.data.user.username}`);
    console.log(`  Token received: ${!!registerResponse.data.token}\n`);
    
    // Test 4: Login Endpoint
    console.log('4. Testing Login Endpoint...\n');
    const loginResponse = await axios.post('http://localhost:3000/api/auth/login', {
      username: testData.username,
      password: testData.password
    });
    
    console.log('✓ Login successful through API Gateway');
    console.log(`  Message: ${loginResponse.data.message}`);
    console.log(`  User: ${loginResponse.data.user.username}`);
    console.log(`  Token received: ${!!loginResponse.data.token}\n`);
    
  } catch (error) {
    if (error.response) {
      console.error('✗ Registration/Login test failed');
      console.error(`  Status: ${error.response.status}`);
      console.error(`  Data: ${JSON.stringify(error.response.data)}\n`);
    } else {
      console.error('✗ Registration/Login test failed');
      console.error(`  Error: ${error.message}\n`);
    }
  }
  
  console.log('Comprehensive test completed.');
}

testAllServices().catch(console.error);