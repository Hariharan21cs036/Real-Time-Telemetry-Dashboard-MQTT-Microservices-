const axios = require('axios');

async function testUserService() {
  try {
    console.log('Testing User Service connectivity...');
    
    // Test direct connection to User Service
    const userServiceResponse = await axios.get('http://localhost:3002/');
    console.log('User Service direct connection:', userServiceResponse.status, userServiceResponse.data);
    
    // Test connection through API Gateway
    const apiGatewayResponse = await axios.get('http://localhost:3000/api/users/');
    console.log('User Service via API Gateway:', apiGatewayResponse.status, apiGatewayResponse.data);
    
  } catch (error) {
    console.error('Error testing User Service:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testUserService();