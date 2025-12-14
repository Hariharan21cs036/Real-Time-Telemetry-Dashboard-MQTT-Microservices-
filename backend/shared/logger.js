/**
 * Shared logger utility for all services
 */

const fs = require('fs');
const path = require('path');

// Ensure logs directory exists
const logsDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

// Log levels
const LOG_LEVELS = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3
};

// Current log level (can be set via environment variable)
const currentLogLevel = LOG_LEVELS[process.env.LOG_LEVEL || 'INFO'];

// Get timestamp for logs
const getTimestamp = () => {
  return new Date().toISOString();
};

// Write log to file
const writeToFile = (level, message) => {
  const logMessage = `[${getTimestamp()}] [${level}] ${message}\n`;
  const logFile = path.join(logsDir, `${new Date().toISOString().split('T')[0]}.log`);
  
  fs.appendFileSync(logFile, logMessage);
};

// Log function
const log = (level, message, service = 'unknown') => {
  // Check if we should log this level
  if (LOG_LEVELS[level] > currentLogLevel) {
    return;
  }
  
  const formattedMessage = `[${service}] ${message}`;
  
  // Write to file
  writeToFile(level, formattedMessage);
  
  // Also log to console
  const consoleMessage = `[${getTimestamp()}] [${level}] [${service}] ${message}`;
  console.log(consoleMessage);
};

// Specific log functions
const error = (message, service = 'unknown') => {
  log('ERROR', message, service);
};

const warn = (message, service = 'unknown') => {
  log('WARN', message, service);
};

const info = (message, service = 'unknown') => {
  log('INFO', message, service);
};

const debug = (message, service = 'unknown') => {
  log('DEBUG', message, service);
};

module.exports = {
  error,
  warn,
  info,
  debug
};