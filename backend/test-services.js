// Test script to verify all services are working correctly
const axios = require('axios');
const mqtt = require('mqtt');

// Service URLs
const API_GATEWAY_URL = 'http://localhost:3000';
const SOCKET_SERVICE_URL = 'http://localhost:3004';

// Test user credentials
const testUser = {
  username: 'admin',
  email: 'admin@test.com',
  password: 'password123'
};

async function testServices() {
  console.log('Testing Telemetry Dashboard Services...\n');

  try {
    // Test 1: API Gateway Health Check
    console.log('1. Testing API Gateway Health Check...');
    const gatewayHealth = await axios.get(`${API_GATEWAY_URL}/health`);
    console.log('   ✓ API Gateway is running\n');

    // Test 2: Auth Service - Register User
    console.log('2. Testing Auth Service - User Registration...');
    const registerResponse = await axios.post(`${API_GATEWAY_URL}/api/auth/register`, testUser);
    const { token } = registerResponse.data;
    console.log('   ✓ User registered successfully\n');

    // Test 3: Auth Service - Login User
    console.log('3. Testing Auth Service - User Login...');
    const loginResponse = await axios.post(`${API_GATEWAY_URL}/api/auth/login`, {
      username: testUser.username,
      password: testUser.password
    });
    console.log('   ✓ User logged in successfully\n');

    // Test 4: User Service - Get Users
    console.log('4. Testing User Service - Get Users...');
    const usersResponse = await axios.get(`${API_GATEWAY_URL}/api/users`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('   ✓ Retrieved users list\n');

    // Test 5: Socket Service - Health Check
    console.log('5. Testing Socket Service - Health Check...');
    const socketHealth = await axios.get(`${SOCKET_SERVICE_URL}/health`);
    console.log('   ✓ Socket Service is running\n');

    // Test 6: MQTT Ingest Service - Send Test Data
    console.log('6. Testing MQTT Ingest Service - Sending Test Data...');
    const client = mqtt.connect('mqtt://localhost:1883');
    
    client.on('connect', () => {
      console.log('   ✓ Connected to MQTT broker');
      
      // Send test telemetry data
      const testData = {
        param1: 95.5,
        param2: 0.650,
        param3: 420.0,
        param4: 250.0,
        param5: 35.0,
        timestamp: new Date().toISOString()
      };
      
      client.publish('telemetry/data', JSON.stringify(testData));
      console.log('   ✓ Test data sent to MQTT topic\n');
      
      // Close MQTT connection
      client.end();
    });

    console.log('All services tests completed successfully!');
    console.log('\nTo test the full application:');
    console.log('1. Make sure PostgreSQL is running');
    console.log('2. Make sure MQTT broker (Mosquitto) is running');
    console.log('3. Start all backend services: cd backend && npm run dev');
    console.log('4. Start frontend: cd frontend/telemetry-dashboard && npm start');
    console.log('5. Open browser to http://localhost:3000');

  } catch (error) {
    console.error('Error testing services:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Status:', error.response.status);
    }
  }
}

// Run the tests
testServices();