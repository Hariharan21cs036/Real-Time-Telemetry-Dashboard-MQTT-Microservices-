const { Sequelize } = require('sequelize');
const logger = require('../../../shared/logger');
const { hashPassword } = require('../services/bcrypt.service');

// Import User model
const User = require('../../../models/User');

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] }
    });
    res.json(users);
  } catch (error) {
    logger.error(`Error fetching users: ${error.message}`, 'User-Service');
    logger.error(`Error stack: ${error.stack}`, 'User-Service');
    
    // Provide more specific error messages
    if (error.name === 'SequelizeConnectionError') {
      return res.status(500).json({ 
        message: 'Database connection error. Please try again later.' 
      });
    } else {
      return res.status(500).json({ 
        message: 'Internal server error while fetching users: ' + error.message 
      });
    }
  }
};

// Get user by ID
const getUserById = async (req, res) => {
  try {
    // Regular users can only access their own data
    if (req.user.role !== 'admin' && req.user.id != req.params.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] }
    });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    logger.error(`Error fetching user: ${error.message}`, 'User-Service');
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update user
const updateUser = async (req, res) => {
  try {
    // Regular users can only update their own data
    if (req.user.role !== 'admin' && req.user.id != req.params.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const { username, email, role } = req.body;
    const user = await User.findByPk(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Update fields
    if (username) user.username = username;
    if (email) user.email = email;
    // Only admins can change roles
    if (role && req.user.role === 'admin') user.role = role;
    
    await user.save();
    
    logger.info(`Updated user with ID: ${req.params.id}`, 'User-Service');
    
    res.json({ 
      message: 'User updated successfully',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    logger.error(`Error updating user: ${error.message}`, 'User-Service');
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Admin user registration
const registerUser = async (req, res) => {
  try {
    // Only admins can register new users
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const { username, email, password, role } = req.body;
    
    // Validate required fields
    if (!username || !email || !password) {
      return res.status(400).json({ 
        message: 'Username, email, and password are required' 
      });
    }
    
    // Check if user already exists
    const existingUser = await User.findOne({
      where: {
        [Sequelize.Op.or]: [{ username }, { email }]
      }
    });

    if (existingUser) {
      return res.status(400).json({ 
        message: 'User already exists'
      });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user - admins can set any role
    const userRole = role || 'user';
    
    // Create user
    const user = await User.create({
      username,
      email,
      password: hashedPassword,
      role: userRole
    });

    logger.info(`User registered by admin: ${username}`, 'User-Service');
    
    // Return success response without password
    const userResponse = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    };
    
    res.status(201).json({
      message: 'User registered successfully',
      user: userResponse
    });
  } catch (error) {
    logger.error(`Admin registration error: ${error.message}`, 'User-Service');
    logger.error(`Error stack: ${error.stack}`, 'User-Service');
    
    // Provide more specific error messages
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ 
        message: 'Username or email already exists' 
      });
    } else if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({ 
        message: 'Validation error: ' + error.message 
      });
    } else if (error.name === 'SequelizeConnectionError') {
      return res.status(500).json({ 
        message: 'Database connection error. Please try again later.' 
      });
    } else {
      return res.status(500).json({ 
        message: 'Internal server error during registration: ' + error.message 
      });
    }
  }
};

// Delete user
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    
    if (!user) {
      logger.warn(`User not found with ID: ${req.params.id}`, 'User-Service');
      return res.status(404).json({ message: 'User not found' });
    }
    
    await user.destroy();
    logger.info(`Deleted user with ID: ${req.params.id}`, 'User-Service');
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    logger.error(`Error deleting user: ${error.message}`, 'User-Service');
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Health check
const healthCheck = (req, res) => {
  const PORT = process.env.USER_SERVICE_PORT || 3002;
  res.status(200).json({ 
    status: 'User Service is running',
    port: PORT,
    timestamp: new Date().toISOString()
  });
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  registerUser,
  deleteUser,
  healthCheck
};