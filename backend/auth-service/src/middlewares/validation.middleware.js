const { validateEmail } = require('../../../shared/utils');

// Validation middleware for registration
const validateRegistrationData = (req, res, next) => {
  const { username, email, password } = req.body;
  
  // Check required fields
  if (!username || !email || !password) {
    return res.status(400).json({ 
      message: 'Username, email, and password are required',
      code: 'MISSING_FIELDS'
    });
  }
  
  // Validate email format
  if (!validateEmail(email)) {
    return res.status(400).json({ 
      message: 'Invalid email format',
      code: 'INVALID_EMAIL'
    });
  }
  
  // Validate password strength
  if (password.length < 6) {
    return res.status(400).json({ 
      message: 'Password must be at least 6 characters long',
      code: 'WEAK_PASSWORD'
    });
  }
  
  // Validate username length
  if (username.length < 3) {
    return res.status(400).json({ 
      message: 'Username must be at least 3 characters long',
      code: 'INVALID_USERNAME'
    });
  }
  
  next();
};

// Validation middleware for login
const validateLoginData = (req, res, next) => {
  const { username, password } = req.body;
  
  // Check required fields
  if (!username || !password) {
    return res.status(400).json({ 
      message: 'Username and password are required',
      code: 'MISSING_FIELDS'
    });
  }
  
  next();
};

module.exports = {
  validateRegistrationData,
  validateLoginData
};