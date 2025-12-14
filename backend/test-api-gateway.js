const axios = require('axios');

// Test all services through API Gateway
async function testAllServices() {
  const API_GATEWAY_URL = 'http://localhost:3000';
  
  console.log('Testing API Gateway and all connected services...\n');
  
  try {
    // Test API Gateway health
    console.log('1. Testing API Gateway health...');
    const gatewayResponse = await axios.get(`${API_GATEWAY_URL}/`);
    console.log(`   Status: ${gatewayResponse.status}`);
    console.log(`   Response: ${JSON.stringify(gatewayResponse.data)}\n`);
    
    // Test Auth Service health
    console.log('2. Testing Auth Service health...');
    const authResponse = await axios.get(`${API_GATEWAY_URL}/api/auth/`);
    console.log(`   Status: ${authResponse.status}`);
    console.log(`   Response: ${JSON.stringify(authResponse.data)}\n`);
    
    // Test User Service health
    console.log('3. Testing User Service health...');
    const userResponse = await axios.get(`${API_GATEWAY_URL}/api/users/`);
    console.log(`   Status: ${userResponse.status}`);
    console.log(`   Response: ${JSON.stringify(userResponse.data)}\n`);
    
    // Test Socket Service health
    console.log('4. Testing Socket Service health...');
    const socketResponse = await axios.get(`${API_GATEWAY_URL}/api/socket/health`);
    console.log(`   Status: ${socketResponse.status}`);
    console.log(`   Response: ${JSON.stringify(socketResponse.data)}\n`);
    
    console.log('All services are properly connected through the API Gateway!');
  } catch (error) {
    console.error('Error testing services:', error.message);
    if (error.response) {
      console.error(`Response status: ${error.response.status}`);
      console.error(`Response data: ${JSON.stringify(error.response.data)}`);
    }
  }
}

testAllServices();