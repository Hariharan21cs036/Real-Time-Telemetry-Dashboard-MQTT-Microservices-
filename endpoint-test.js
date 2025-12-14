/**
 * Simple endpoint test script to verify that the API endpoints are working correctly
 */

const axios = require('axios');

async function testEndpoints() {
  console.log('Testing API Endpoints...\n');
  
  try {
    // Test 1: API Gateway Health Check
    console.log('1. Testing API Gateway Health Check...');
    const healthResponse = await axios.get('http://localhost:3000/health');
    console.log('   ✓ API Gateway is running');
    console.log(`   Status: ${healthResponse.data.status}\n`);
    
    // Test 2: Test a simple registration with validation
    console.log('2. Testing Registration Validation...');

    // Test with missing fields
    try {
      await axios.post('http://localhost:3000/api/auth/register', {
        username: 'testuser'
        // Missing email and password
      });
      console.log('   ✗ Should have failed with missing fields');
    } catch (error) {
      if (error.response && error.response.status === 400) {
        console.log('   ✓ Correctly rejected registration with missing fields');
        console.log(`   Message: ${error.response.data.message}`);
        console.log(`   Code: ${error.response.data.code}\n`);
      } else {
        console.log('   ? Unexpected response:', error.message);
      }
    }

    // Test 3: Test a simple login with validation
    console.log('3. Testing Login Validation...');
    
    // Test with missing fields
    try {
      await axios.post('http://localhost:3000/api/auth/login', {
        username: 'testuser'
        // Missing password
      });
      console.log('   ✗ Should have failed with missing fields');
    } catch (error) {
      if (error.response && error.response.status === 400) {
        console.log('   ✓ Correctly rejected login with missing fields');
        console.log(`   Message: ${error.response.data.message}`);
        console.log(`   Code: ${error.response.data.code}\n`);
      } else {
        console.log('   ? Unexpected response:', error.message);
      }
    }
    
    console.log('Endpoint validation tests completed successfully!');
    console.log('\nNote: For full registration/login tests, you would need to provide valid data');
    console.log('and ensure the database is properly configured and accessible.');
    
  } catch (error) {
    console.error('Test failed with error:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

// Run the test
testEndpoints();