# Real-Time Telemetry Dashboard

A comprehensive real-time telemetry dashboard application built with microservices architecture using Node.js, Express.js, React, and Ant Design. The application demonstrates real-time data ingestion using MQTT, microservice-style backend separation, and real-time UI updates using Socket.IO.

## Features

- **Microservices Architecture**: Backend structured as separate services (API Gateway, Auth Service, User Service, MQTT Ingest Service, Socket Service)
- **Real-time Data**: Live telemetry data visualization with multiple chart types
- **Authentication**: Secure JWT-based authentication and authorization
- **Multiple Views**: Grid view, List view, and Chart views (Radar, Bar, Line)
- **Responsive Design**: Mobile-friendly interface using Ant Design

## Technical Stack

### Backend
- **Node.js** with **Express.js**
- **PostgreSQL** with **Sequelize ORM**
- **JWT** and **bcrypt** for authentication
- **Socket.IO** for real-time communication
- **MQTT** for message brokering

### Frontend
- **React.js** with **Ant Design**
- **Recharts** for data visualization
- **Socket.IO Client** for real-time updates

## Services

1. **API Gateway** (Port 3000)
   - Single entry point for all client requests
   - Routes requests to appropriate services

2. **Auth Service** (Port 3001)
   - Handles login, registration, JWT generation and validation

3. **User Service** (Port 3002)
   - Handles user CRUD operations

4. **MQTT Ingest Service** (Port 3003)
   - Subscribes to MQTT topics and receives telemetry sample data
   - Generates simulated telemetry data

5. **Socket Service** (Port 3004)
   - Emits real-time data to frontend using Socket.IO

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL
- MQTT Broker (Mosquitto recommended)

## Setup Instructions

### Backend Setup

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

3. Set up PostgreSQL database and update `.env` files with your database credentials

4. Initialize the database (create tables):
   ```
   npm run init-db
   ```

5. Run all services:
   ```
   cd backend
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```
   cd frontend/telemetry-dashboard
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the development server:
   ```
   npm start
   ```

## Running All Services

You can start all services (backend and frontend) using the provided script:

```
npm start
```

This will start all backend microservices and the frontend application.

## Database Initialization

To initialize the database and create all required tables:

```
npm run init-db
```

This will:
- Connect to the configured database
- Create all required tables (Users, Roles, Sessions, TelemetryLogs)
- Create default roles (admin, user)

## Testing

You can test the environment configuration and database connection:

```
npm run test:env    # Test environment variables
npm run test:db     # Test database connection
```

## Telemetry Parameters

The dashboard processes the following telemetry parameters with their respective ranges:

1. **param1** - Input Voltage (V): Min 86, Safe 90, Max 110
2. **param2** - DC Input Current (A): Min 0.321, Safe 0.550, Max 1.00
3. **param3** - AC Input Current (mA): Min 300, Safe 450, Max 600
4. **param4** - Indication Voltage (mA): Min 150, Safe 200, Max 300
5. **param5** - Temperature (°C): Min 12, Safe 30, Max 45

## Project Structure

```
├── backend/
│   ├── api-gateway/
│   ├── auth-service/
│   ├── user-service/
│   ├── mqtt-ingest-service/
│   ├── socket-service/
│   ├── models/
│   └── config/
└── frontend/
    └── telemetry-dashboard/
        ├── src/
        │   ├── components/
        │   └── App.js
        └── package.json
```

## Documentation

For detailed documentation, please refer to:
- [Backend README](backend/README.md)
- [Frontend README](frontend/telemetry-dashboard/README.md)

## License

This project is licensed under the MIT License.