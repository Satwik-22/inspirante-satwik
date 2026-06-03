// Load environment variables from .env file FIRST — before anything else
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Connect to MongoDB
connectDB();

const app = express();

// --- Middleware ---

// CORS allows our frontend (running on a different port/origin) to make requests
app.use(cors());

// Parse incoming JSON request bodies
// Without this, req.body would be undefined
app.use(express.json());

// Parse URL-encoded form data (not strictly needed for our JSON API, but good practice)
app.use(express.urlencoded({ extended: false }));

// --- Routes ---
// All routes are prefixed with /api/ as required by the spec

app.use('/api/auth', require('./routes/auth'));
app.use('/api/events', require('./routes/events'));
app.use('/api/register', require('./routes/registrations'));

// --- Health check route ---
// Useful for quickly checking if the server is running
app.get('/api/health', (req, res) => {
  res.status(200).json({ message: 'Server is running' });
});

// --- 404 handler ---
// If no route matched, send a 404
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// --- Global error handler ---
// Catches any unhandled errors thrown in routes
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.stack);
  res.status(500).json({ message: 'Something went wrong on the server' });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});