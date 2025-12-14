const logger = require('../../../shared/logger');

// Store connected clients (in a real application, you might want to use a more robust storage solution)
const connectedClients = new Map();

// Endpoint to emit telemetry data to all clients
const emitTelemetry = (io) => async (req, res) => {
  try {
    const telemetryData = req.body;
    logger.info(`Emitting telemetry data: ${JSON.stringify(telemetryData)}`, 'Socket-Service');
    
    // Emit to all connected clients
    io.emit('telemetry-update', telemetryData);
    
    // Emit to specific parameter rooms
    io.to('param1').emit('param1-update', { value: telemetryData.param1, timestamp: telemetryData.timestamp });
    io.to('param2').emit('param2-update', { value: telemetryData.param2, timestamp: telemetryData.timestamp });
    io.to('param3').emit('param3-update', { value: telemetryData.param3, timestamp: telemetryData.timestamp });
    io.to('param4').emit('param4-update', { value: telemetryData.param4, timestamp: telemetryData.timestamp });
    io.to('param5').emit('param5-update', { value: telemetryData.param5, timestamp: telemetryData.timestamp });
    
    res.status(200).json({ message: 'Telemetry data emitted successfully' });
  } catch (error) {
    logger.error(`Error emitting telemetry data: ${error.message}`, 'Socket-Service');
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Health check endpoint
const healthCheck = (req, res) => {
  // We need to get the connected clients count from the socket.io instance
  // This will be passed in when we set up the routes
  const clientsCount = req.app.locals.connectedClients ? req.app.locals.connectedClients.size : 0;
  
  res.status(200).json({ 
    status: 'OK', 
    clients: clientsCount,
    uptime: process.uptime()
  });
};

// Socket.IO connection handling
const handleConnection = (io) => (socket) => {
  logger.info(`New client connected: ${socket.id}`, 'Socket-Service');
  
  // Join room for specific parameter
  socket.on('join-room', (room) => {
    socket.join(room);
    logger.info(`Client ${socket.id} joined room ${room}`, 'Socket-Service');
  });
  
  // Leave room
  socket.on('leave-room', (room) => {
    socket.leave(room);
    logger.info(`Client ${socket.id} left room ${room}`, 'Socket-Service');
  });
  
  // Handle disconnection
  socket.on('disconnect', () => {
    logger.info(`Client disconnected: ${socket.id}`, 'Socket-Service');
    // Note: We can't directly access connectedClients here, this is handled in the main server
  });
};

module.exports = {
  emitTelemetry,
  healthCheck,
  handleConnection,
  connectedClients
};