# Telemetry Dashboard Frontend

A modern real-time telemetry dashboard built with React, Ant Design, and Recharts for monitoring and visualizing telemetry data.

## Features

- **Real-time Data Visualization**: Live telemetry data displayed in multiple chart formats (Radar, Bar, Line)
- **Multiple Views**: Grid view, List view, and Chart views
- **User Authentication**: Secure login and registration system
- **Responsive Design**: Mobile-friendly interface using Ant Design
- **Dark/Light Theme**: Toggle between light and dark themes

## Technical Stack

- **React.js** with **React Hooks**
- **Ant Design** for UI components
- **Recharts** for data visualization
- **Socket.IO Client** for real-time updates
- **Axios** for HTTP requests
- **React Router** for navigation

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## Installation

1. Navigate to the frontend directory:
   ```
   cd frontend/telemetry-dashboard
   ```

2. Install dependencies:
   ```
   npm install
   ```

## Configuration

Create a `.env` file in the root of the frontend directory with the following variables:

```
PORT=4000
REACT_APP_API_URL=http://localhost:3000
```

Note: The frontend runs on port 4000, but communicates with the backend API Gateway on port 3000.

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in development mode.
Open [http://localhost:4000](http://localhost:4000) to view it in the browser.

The page will reload if you make edits.
You will also see any lint errors in the console.

### `npm test`

Launches the test runner in interactive watch mode.

### `npm run build`

Builds the app for production to the `build` folder.
It correctly bundles React in production mode and optimizes the build for the best performance.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

## Project Structure

```
src/
├── components/
│   ├── AuthWrapper.js
│   ├── Dashboard.js
│   ├── Gridview.js
│   ├── Listview.js
│   ├── Login.js
│   └── Register.js
├── contexts/
│   └── ThemeContext.js
├── App.js
├── index.js
└── setupTests.js
```

## API Endpoints

The frontend communicates with the backend services through the API Gateway at `http://localhost:3000`:

- **POST `/api/auth/register`** - User registration
- **POST `/api/auth/login`** - User login
- **POST `/api/auth/verify-token`** - Token verification
- **GET `/api/users`** - Get all users
- **GET `/api/users/:id`** - Get user by ID
- **PUT `/api/users/:id`** - Update user
- **DELETE `/api/users/:id`** - Delete user

## How API Calls Work

The frontend makes API calls to the API Gateway which routes them to the appropriate backend services:

1. Frontend calls `POST /api/auth/register` → Sent to API Gateway at `http://localhost:3000`
2. API Gateway routes to Auth Service → Processed as `/register` on `http://localhost:3001`
3. Response sent back through API Gateway → Returned to frontend

## Telemetry Parameters

The dashboard processes the following telemetry parameters with their respective ranges:

1. **param1** - Input Voltage (V): Min 86, Safe 90, Max 110
2. **param2** - DC Input Current (A): Min 0.321, Safe 0.550, Max 1.00
3. **param3** - AC Input Current (mA): Min 300, Safe 450, Max 600
4. **param4** - Indication Voltage (mA): Min 150, Safe 200, Max 300
5. **param5** - Temperature (°C): Min 12, Safe 30, Max 45

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).