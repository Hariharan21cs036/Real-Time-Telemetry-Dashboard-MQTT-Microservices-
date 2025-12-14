const mqtt = require('mqtt');
const axios = require('axios');
require('dotenv').config({ path: '.env' });

// Import shared utilities
const { generateRandomTelemetryData } = require('../shared/utils');
const logger = require('../shared/logger');

// Use API Gateway instead of direct Socket Service connection
const API_GATEWAY_HOST = process.env.API_GATEWAY_HOST || 'localhost';
const API_GATEWAY_PORT = process.env.API_GATEWAY_PORT || 3000;
const API_GATEWAY_URL = `http://${API_GATEWAY_HOST}:${API_GATEWAY_PORT}`;

const MQTT_BROKER_URL = process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883';
const MQTT_TOPIC = process.env.MQTT_TOPIC || 'telemetry/data';

// Connect to MQTT broker
const client = mqtt.connect(MQTT_BROKER_URL);

client.on('connect', () => {
  logger.info('Connected to MQTT broker', 'MQTT-Ingest');
  client.subscribe(MQTT_TOPIC, (err) => {
    if (err) {
      logger.error(`Error subscribing to topic: ${err.message}`, 'MQTT-Ingest');
    } else {
      logger.info(`Subscribed to topic ${MQTT_TOPIC}`, 'MQTT-Ingest');
    }
  });
});

client.on('error', (error) => {
  logger.error(`MQTT connection error: ${error.message}`, 'MQTT-Ingest');
});

// Handle incoming messages
client.on('message', async (topic, message) => {
  try {
    // Parse the incoming message
    const data = JSON.parse(message.toString());
    logger.info(`Received data: ${JSON.stringify(data)}`, 'MQTT-Ingest');

    // Forward data to API Gateway which will proxy to Socket Service
    // The API Gateway should have a route like /api/socket/emit-telemetry
    const response = await axios.post(`${API_GATEWAY_URL}/api/socket/emit-telemetry`, data, {
      timeout: 30000 // 30 seconds timeout
    });
    logger.info('Data forwarded to API Gateway', 'MQTT-Ingest');
  } catch (error) {
    logger.error(`Error processing message: ${error.message}`, 'MQTT-Ingest');
  }
});

// Publish simulated data periodically (every 2 seconds)
setInterval(() => {
  const data = generateRandomTelemetryData();
  client.publish(MQTT_TOPIC, JSON.stringify(data));
  logger.info(`Published simulated data: ${JSON.stringify(data)}`, 'MQTT-Ingest');
}, 2000);

logger.info('MQTT Ingest Service started', 'MQTT-Ingest');