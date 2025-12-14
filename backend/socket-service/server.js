const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

// Import shared logger
const logger = require('../shared/logger');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.SOCKET_SERVICE_PORT || 3004;

// Store connected clients
const connectedClients = new Map();

// Store io instance in app locals so controllers can access it
app.locals.io = io;
app.locals.connectedClients = connectedClients;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Import routes
const routes = require('./src/routes');

// Use routes
app.use('/', routes);

// Socket.IO connection handling
io.on('connection', (socket) => {
  logger.info(`New client connected: ${socket.id}`, 'Socket-Service');
  connectedClients.set(socket.id, socket);
  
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
    connectedClients.delete(socket.id);
  });
});

server.listen(PORT, () => {
  logger.info(`Socket Service running on port ${PORT}`, 'Socket-Service');
});