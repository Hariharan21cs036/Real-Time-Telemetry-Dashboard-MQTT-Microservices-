#!/usr/bin/env node

/**
 * Script to run all backend services and frontend application
 * This script starts all the microservices including the API Gateway and the frontend application
 */

const { spawn } = require('child_process');
const path = require('path');

// Function to execute a command
function runCommand(command, cwd, serviceName) {
  console.log(`Starting ${serviceName}...`);
  console.log(`Command: ${command}`);
  console.log(`Directory: ${cwd}`);
  console.log('-'.repeat(50));
  
  // Split command properly for Windows
  const cmdParts = command.split(' ');
  const cmd = cmdParts[0];
  const args = cmdParts.slice(1);
  
  const process = spawn(cmd, args, { cwd, stdio: 'inherit', shell: true });
  
  process.on('close', (code) => {
    console.log(`${serviceName} exited with code ${code}`);
  });
  
  process.on('error', (error) => {
    console.error(`Error starting ${serviceName}:`, error.message);
  });
  
  return process;
}

// Function to start all backend services (including API Gateway)
function startBackendServices() {
  console.log('Starting all backend services...');
  const backendDir = path.join(__dirname, 'backend');
  
  // Start individual services including API Gateway
  const apiGatewayProcess = runCommand('npm run dev --prefix api-gateway', backendDir, 'API Gateway');
  const authProcess = runCommand('npm run dev --prefix auth-service', backendDir, 'Auth Service');
  const userProcess = runCommand('npm run dev --prefix user-service', backendDir, 'User Service');
  const mqttProcess = runCommand('npm run dev --prefix mqtt-ingest-service', backendDir, 'MQTT Ingest Service');
  const socketProcess = runCommand('npm run dev --prefix socket-service', backendDir, 'Socket Service');
  
  return { apiGatewayProcess, authProcess, userProcess, mqttProcess, socketProcess };
}

// Function to start frontend application
function startFrontend() {
  console.log('Starting frontend application...');
  const frontendDir = path.join(__dirname, 'frontend', 'telemetry-dashboard');
  
  // Check if frontend directory exists
  const fs = require('fs');
  if (!fs.existsSync(frontendDir)) {
    console.log('Frontend directory not found. Skipping frontend startup.');
    console.log('To start frontend manually:');
    console.log('1. cd frontend/telemetry-dashboard');
    console.log('2. npm start');
    return null;
  }
  
  return runCommand('npm start', frontendDir, 'Frontend Application');
}

// Main function
function main() {
  console.log('Telemetry Dashboard - Start All Services');
  console.log('='.repeat(50));
  
  // Check prerequisites
  console.log('Prerequisites:');
  console.log('1. PostgreSQL database should be running');
  console.log('2. MQTT broker (Mosquitto) should be running');
  console.log('');
  
  // Start backend services
  const backendProcesses = startBackendServices();
  
  // Start frontend (optional)
  setTimeout(() => {
    const frontendProcess = startFrontend();
    
    console.log('\nAll services started!');
    console.log('Access the application at: http://localhost:4000');
  }, 3000); // Give backend some time to start
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\nShutting down services...');
    process.exit(0);
  });
}

// Run the script
main();