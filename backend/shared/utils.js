/**
 * Shared utility functions for all services
 */

// Function to format timestamps
const formatTimestamp = (date) => {
  return date ? new Date(date).toISOString() : new Date().toISOString();
};

// Function to validate email format
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Function to generate random telemetry data
const generateRandomTelemetryData = () => {
  // Parameter ranges from requirements
  const paramRanges = {
    param1: { min: 86, safe: 90, max: 110 },    // Input Voltage (V)
    param2: { min: 0.321, safe: 0.550, max: 1.00 }, // DC Input Current (A)
    param3: { min: 300, safe: 450, max: 600 },   // AC Input Current (mA)
    param4: { min: 150, safe: 200, max: 300 },   // Indication Voltage (mA)
    param5: { min: 12, safe: 30, max: 45 }       // Temperature (°C)
  };

  // Generate random values within ranges
  const generateValue = (range) => {
    return Math.random() * (range.max - range.min) + range.min;
  };

  return {
    param1: parseFloat(generateValue(paramRanges.param1).toFixed(2)),
    param2: parseFloat(generateValue(paramRanges.param2).toFixed(3)),
    param3: parseFloat(generateValue(paramRanges.param3).toFixed(2)),
    param4: parseFloat(generateValue(paramRanges.param4).toFixed(2)),
    param5: parseFloat(generateValue(paramRanges.param5).toFixed(2)),
    timestamp: formatTimestamp()
  };
};

// Function to check if a value is within safe range
const isValueInSafeRange = (param, value) => {
  // Parameter ranges from requirements
  const paramRanges = {
    param1: { safe: 90, max: 110 },    // Input Voltage (V)
    param2: { safe: 0.550, max: 1.00 }, // DC Input Current (A)
    param3: { safe: 450, max: 600 },   // AC Input Current (mA)
    param4: { safe: 200, max: 300 },   // Indication Voltage (mA)
    param5: { safe: 30, max: 45 }       // Temperature (°C)
  };

  const range = paramRanges[param];
  if (!range) return false;
  
  return value >= range.safe && value <= range.max;
};

// Function to check if a value is dangerous (outside max range)
const isValueDangerous = (param, value) => {
  // Parameter ranges from requirements
  const paramRanges = {
    param1: { min: 86, max: 110 },    // Input Voltage (V)
    param2: { min: 0.321, max: 1.00 }, // DC Input Current (A)
    param3: { min: 300, max: 600 },   // AC Input Current (mA)
    param4: { min: 150, max: 300 },   // Indication Voltage (mA)
    param5: { min: 12, max: 45 }       // Temperature (°C)
  };

  const range = paramRanges[param];
  if (!range) return true;
  
  return value < range.min || value > range.max;
};

module.exports = {
  formatTimestamp,
  validateEmail,
  generateRandomTelemetryData,
  isValueInSafeRange,
  isValueDangerous
};