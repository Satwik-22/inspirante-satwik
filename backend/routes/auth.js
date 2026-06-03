const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

// POST /api/auth/login
// This route handles login for both admins and students
router.post('/login', async (req, res) => {
  try {
    // Destructure username and password from the request body
    const { username, password } = req.body;

    // Basic validation — make sure both fields were provided
    if (!username || !password) {
      return res.status(400).json({ message: 'Please provide username and password' });
    }

    // Look up the user in the database by username
    const user = await User.findOne({ username });

    // If no user found, return generic error (don't say "username not found"
    // as that leaks information about which usernames exist)
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // bcrypt.compare hashes the provided password and compares it
    // to the stored hash — this is the safe way to check passwords
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Credentials are valid — create a JWT token
    // The token "payload" contains non-sensitive info we want to access later
    const token = jwt.sign(
      {
        id: user._id,
        username: user.username,
        name: user.name,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }  // Token expires in 24 hours
    );

    // Send back the token and basic user info
    res.status(200).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

module.exports = router;