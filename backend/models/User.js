const mongoose = require('mongoose');

// A "schema" defines what shape our data has in the database
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true   // This field must exist
  },
  username: {
    type: String,
    required: true,
    unique: true     // No two users can have the same username
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'student'],  // Only these two values are allowed
    default: 'student'
  }
}, {
  timestamps: true   // Automatically adds createdAt and updatedAt fields
});

// mongoose.model creates a "User" collection in MongoDB based on this schema
module.exports = mongoose.model('User', userSchema);