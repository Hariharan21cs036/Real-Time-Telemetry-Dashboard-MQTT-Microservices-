#!/usr/bin/env node

/**
 * Test script to verify that environment variables are loaded correctly
 */

// Test backend/.env
console.log('Testing backend/.env configuration...');
require('dotenv').config({ path: './.env' });

console.log('NILEDB_API_URL:', process.env.NILEDB_API_URL);
console.log('NILEDB_PASSWORD:', process.env.NILEDB_PASSWORD);
console.log('NILEDB_POSTGRES_URL:', process.env.NILEDB_POSTGRES_URL);
console.log('NILEDB_URL:', process.env.NILEDB_URL);
console.log('NILEDB_USER:', process.env.NILEDB_USER);
console.log('POSTGRES_URL:', process.env.POSTGRES_URL);
console.log('JWT_SECRET:', process.env.JWT_SECRET);
console.log('---------------------------');

// Test auth-service/.env
console.log('Testing auth-service/.env configuration...');
require('dotenv').config({ path: './auth-service/.env' });

console.log('AUTH SERVICE PORT:', process.env.PORT);
console.log('POSTGRES_URL:', process.env.POSTGRES_URL);
console.log('JWT_SECRET:', process.env.JWT_SECRET);
console.log('---------------------------');

console.log('Environment configuration test completed.');