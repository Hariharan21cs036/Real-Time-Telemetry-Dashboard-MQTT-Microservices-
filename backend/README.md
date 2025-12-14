# Telemetry Dashboard Backend

A microservices-based backend for the Telemetry Dashboard application, built with Node.js, Express.js, and PostgreSQL.

## Features

- **Microservices Architecture**: Backend structured as separate services (API Gateway, Auth Service, User Service, MQTT Ingest Service, Socket Service)
- **Real-time Data**: Live telemetry data ingestion using MQTT
- **Authentication**: Secure JWT-based authentication and authorization
- **Database**: PostgreSQL with Sequelize ORM
- **Real-time Communication**: WebSocket communication using Socket.IO

## Services

### 1. API Gateway (Port 3000)
- Single entry point for all client requests
- Routes requests to appropriate services
- Strips API prefixes when forwarding to services
- Health check endpoint: `GET /health`

### 2. Auth Service (Port 3001)
- Handles user registration, login, and JWT generation/validation
- Endpoints:
  - `POST /register` - User registration (called via API Gateway as `/api/auth/register`)
  - `POST /login` - User login (called via API Gateway as `/api/auth/login`)
  - `POST /verify-token` - Token verification

### 3. User Service (Port 3002)
- Handles user CRUD operations
- Endpoints:
  - `GET /users` - Get all users (called via API Gateway as `/api/users`)
  - `GET /users/:id` - Get user by ID (called via API Gateway as `/api/users/:id`)
  - `PUT /users/:id` - Update user (called via API Gateway as `/api/users/:id`)
  - `DELETE /users/:id` - Delete user (called via API Gateway as `/api/users/:id`)

### 4. MQTT Ingest Service (Port 3003)
- Subscribes to MQTT topics and receives telemetry sample data
- Generates simulated telemetry data
- Connects to MQTT broker at `mqtt://localhost:1883`

### 5. Socket Service (Port 3004)
- Emits real-time data to frontend using Socket.IO
- Endpoints:
  - `POST /emit-telemetry` - Emit telemetry data to clients (called via API Gateway as `/api/socket/emit-telemetry`)
  - `GET /health` - Health check

## Technical Stack

- **Node.js** with **Express.js**
- **PostgreSQL** with **Sequelize ORM**
- **JWT** and **bcryptjs** for authentication
- **Socket.IO** for real-time communication
- **MQTT** for message brokering

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL or NileDB
- MQTT Broker (Mosquitto recommended)

## Installation

1. Navigate to the backend directory:
   ```
   cd backend
   ```

2. Install dependencies for each service:
   ```
   cd api-gateway && npm install
   cd ../auth-service && npm install
   cd ../user-service && npm install
   cd ../mqtt-ingest-service && npm install
   cd ../socket-service && npm install
   ```

3. Set up database configuration in `.env` files

## Configuration

Each service has its own `.env` file for configuration. The main database configuration should be set in `backend/.env`:

```
# Database Configuration
POSTGRES_URL=your_postgres_connection_url

# Service Ports
API_GATEWAY_PORT=3000
AUTH_SERVICE_PORT=3001
USER_SERVICE_PORT=3002
MQTT_INGEST_SERVICE_PORT=3003
SOCKET_SERVICE_PORT=3004

# JWT Configuration
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=24h

# MQTT Configuration
MQTT_BROKER_URL=mqtt://localhost:1883
MQTT_TOPIC=telemetry/data
```

## Available Scripts

### `npm run dev`

Starts all services in development mode using nodemon for automatic restarts on code changes.

### `npm run start`

Starts all services in production mode.

### `npm run init-db`

Initializes the database and creates all required tables.

### `npm run test:env`

Tests environment variable configuration.

### `npm run test:db`

Tests database connection.

### `npm run install-all`

Installs dependencies for all services.

## Database Schema

### Users Table
- `id` (INTEGER, PRIMARY KEY, AUTO_INCREMENT)
- `username` (STRING, UNIQUE, NOT NULL)
- `email` (STRING, UNIQUE, NOT NULL)
- `password` (STRING, NOT NULL)
- `role` (STRING, DEFAULT 'user')

### Roles Table
- `id` (INTEGER, PRIMARY KEY, AUTO_INCREMENT)
- `name` (STRING, UNIQUE, NOT NULL)

### Sessions Table
- `id` (INTEGER, PRIMARY KEY, AUTO_INCREMENT)
- `userId` (INTEGER, NOT NULL)
- `token` (STRING, NOT NULL)
- `expiresAt` (DATE, NOT NULL)

### TelemetryLogs Table
- `id` (INTEGER, PRIMARY KEY, AUTO_INCREMENT)
- `param1` (FLOAT, NOT NULL)
- `param2` (FLOAT, NOT NULL)
- `param3` (FLOAT, NOT NULL)
- `param4` (FLOAT, NOT NULL)
- `param5` (FLOAT, NOT NULL)
- `timestamp` (DATE, DEFAULT NOW())

## API Endpoints

### Public API (via API Gateway)
The frontend should call these endpoints through the API Gateway at `http://localhost:3000`:

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login with existing credentials
- `POST /api/auth/verify-token` - Verify JWT token
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get specific user by ID
- `PUT /api/users/:id` - Update user information
- `DELETE /api/users/:id` - Delete user
- `POST /api/socket/emit-telemetry` - Emit telemetry data to connected clients

### Internal Service Endpoints
These are the actual endpoints that each service listens on internally:

#### Auth Service (http://localhost:3001)
- `POST /register` - Register a new user
- `POST /login` - Login with existing credentials
- `POST /verify-token` - Verify JWT token

#### User Service (http://localhost:3002)
- `GET /users` - Get all users
- `GET /users/:id` - Get specific user by ID
- `PUT /users/:id` - Update user information
- `DELETE /users/:id` - Delete user

#### Socket Service (http://localhost:3004)
- `POST /emit-telemetry` - Emit telemetry data to connected clients

## Project Structure

```
backend/
├── api-gateway/
├── auth-service/
├── user-service/
├── mqtt-ingest-service/
├── socket-service/
├── config/
├── models/
├── shared/
└── .env
```

## How API Routing Works

The API Gateway acts as a reverse proxy that routes requests from the frontend to the appropriate backend services:

1. Frontend calls `POST /api/auth/register` → API Gateway receives it
2. API Gateway strips the `/api/auth` prefix → Forwards to Auth Service as `/register`
3. Auth Service processes the request and returns the response
4. API Gateway forwards the response back to the frontend

This pattern is used for all service endpoints to provide a clean, unified API interface.

## License

This project is licensed under the MIT License.