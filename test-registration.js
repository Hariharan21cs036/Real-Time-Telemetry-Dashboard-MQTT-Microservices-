const axios = require('axios');

async function testRegistration() {
  try {
    console.log('Testing registration endpoint...');
    
    const response = await axios.post('http://localhost:3000/api/auth/register', {
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123'
    });
    
    console.log('Registration successful!');
    console.log('Response:', response.data);
  } catch (error) {
    console.log('Registration failed!');
    console.log('Error:', error.response?.data || error.message);
  }
}

testRegistration();