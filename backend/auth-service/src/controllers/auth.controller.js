const { Sequelize } = require('sequelize');
const User = require('../models/User');
const { generateToken } = require('../services/jwt.service');
const { hashPassword, comparePassword } = require('../services/bcrypt.service');
const logger = require('../../../shared/logger');

// Register controller
const register = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    
    // Log incoming request for debugging
    logger.info(`Registration request received for username: ${username}, email: ${email}`, 'Auth-Service');

    // Check if user already exists
    const existingUser = await User.findOne({
      where: {
        [Sequelize.Op.or]: [{ username }, { email }]
      }
    });

    if (existingUser) {
      logger.warn(`Registration attempt for existing user: ${username} or ${email}`, 'Auth-Service');
      return res.status(400).json({ 
        message: 'User already exists',
        code: 'USER_EXISTS'
      });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user with default role 'user' - prevent regular users from registering as admins
    const userRole = role && role === 'admin' ? 'user' : (role || 'user');
    
    // Create user
    const user = await User.create({
      username,
      email,
      password: hashedPassword,
      role: userRole
    });

    // Generate token
    const token = generateToken(user);

    logger.info(`User registered successfully: ${username}`, 'Auth-Service');
    
    // Return success response without password
    const userResponse = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    };
    
    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: userResponse
    });
  } catch (error) {
    logger.error(`Registration error: ${error.message}`, 'Auth-Service');
    res.status(500).json({ 
      message: 'Internal server error during registration',
      code: 'REGISTRATION_ERROR'
    });
  }
};

// Login controller
const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Log incoming request for debugging
    logger.info(`Login request received for username: ${username}`, 'Auth-Service');

    // Find user
    const user = await User.findOne({
      where: {
        [Sequelize.Op.or]: [{ username }, { email: username }]
      }
    });

    if (!user) {
      logger.warn(`Login attempt for non-existent user: ${username}`, 'Auth-Service');
      return res.status(401).json({ 
        message: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Check password
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      logger.warn(`Invalid password for user: ${username}`, 'Auth-Service');
      return res.status(401).json({ 
        message: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Generate token
    const token = generateToken(user);

    logger.info(`User logged in successfully: ${username}`, 'Auth-Service');
    
    // Return success response without password
    const userResponse = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    };
    
    res.json({
      message: 'Login successful',
      token,
      user: userResponse
    });
  } catch (error) {
    logger.error(`Login error: ${error.message}`, 'Auth-Service');
    res.status(500).json({ 
      message: 'Internal server error during login',
      code: 'LOGIN_ERROR'
    });
  }
};

// Verify token controller
const verifyToken = (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = require('jsonwebtoken').verify(token, process.env.JWT_SECRET);
    res.json({ valid: true, user: decoded });
  } catch (error) {
    res.status(401).json({ valid: false, message: 'Invalid token' });
  }
};

// Health check controller
const healthCheck = (req, res) => {
  const PORT = process.env.AUTH_SERVICE_PORT || 3001;
  res.status(200).json({ 
    status: 'Auth Service is running',
    port: PORT,
    timestamp: new Date().toISOString()
  });
};

module.exports = {
  register,
  login,
  verifyToken,
  healthCheck
};