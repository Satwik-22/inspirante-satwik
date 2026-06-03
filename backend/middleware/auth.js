const jwt = require('jsonwebtoken');

// "Middleware" in Express is a function that runs BETWEEN receiving a request
// and sending a response. It can check things, modify the request, or reject it.

// This middleware checks if the user sent a valid JWT token
const protect = (req, res, next) => {
  // Look for the token in the Authorization header
  // Format is: "Bearer eyJhbGciOiJ..."
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // No token at all — reject with 401 Unauthorized
    return res.status(401).json({ message: 'No token provided, access denied' });
  }

  // Extract just the token part (remove "Bearer ")
  const token = authHeader.split(' ')[1];

  try {
    // jwt.verify checks that:
    // 1. The token was signed with our secret key
    // 2. The token hasn't expired
    // If both pass, it returns the data we originally put in the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach the user info to the request object so route handlers can use it
    req.user = decoded;

    // Call next() to pass control to the actual route handler
    next();
  } catch (error) {
    // Token is invalid or expired
    return res.status(401).json({ message: 'Token is not valid' });
  }
};

// This middleware additionally checks that the user is an admin
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ message: 'Admin access required' });
  }
};

module.exports = { protect, adminOnly };