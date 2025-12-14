const express = require('express');
const { getAllUsers, getUserById, updateUser, registerUser, deleteUser, healthCheck } = require('../controllers/user.controller');
const { authenticateToken, authorizeAdmin } = require('../middlewares/auth.middleware');

const router = express.Router();

// Health check endpoint (public)
router.get('/', healthCheck);

// Admin user registration (protected - admin only)
router.post('/users', authenticateToken, authorizeAdmin, registerUser);

// Get all users (protected - admin only)
router.get('/users', authenticateToken, authorizeAdmin, getAllUsers);

// Get user by ID (protected)
router.get('/users/:id', authenticateToken, getUserById);

// Update user (protected)
router.put('/users/:id', authenticateToken, updateUser);

// Delete user (protected - admin only)
router.delete('/users/:id', authenticateToken, authorizeAdmin, deleteUser);

module.exports = router;


