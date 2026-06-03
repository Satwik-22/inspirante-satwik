const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',      // References the User collection
    required: true
  },
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',     // References the Event collection
    required: true
  }
}, {
  timestamps: true
});

// This is a "compound unique index" — it prevents the same student
// from registering for the same event twice at the database level
registrationSchema.index({ student: 1, event: 1 }, { unique: true });

module.exports = mongoose.model('Registration', registrationSchema);