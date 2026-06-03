const express = require('express');
const router = express.Router();
const Registration = require('../models/Registration');
const Event = require('../models/Event');
const { protect } = require('../middleware/auth');

// POST /api/register
// Student registers for an event
router.post('/', protect, async (req, res) => {
  try {
    // Admins cannot register for events
    if (req.user.role === 'admin') {
      return res.status(403).json({ message: 'Admins cannot register for events' });
    }

    const { eventId } = req.body;

    if (!eventId) {
      return res.status(400).json({ message: 'Event ID is required' });
    }

    // Check if the event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Count current registrations for this event
    const currentCount = await Registration.countDocuments({ event: eventId });

    // Check if event is already at capacity
    if (currentCount >= event.capacity) {
      return res.status(400).json({ message: 'This event is full' });
    }

    // Check if this student is already registered
    const existing = await Registration.findOne({
      student: req.user.id,
      event: eventId
    });

    if (existing) {
      // This is the clear error message required by the spec
      return res.status(400).json({ message: 'You are already registered for this event' });
    }

    // All checks passed — create the registration
    const registration = await Registration.create({
      student: req.user.id,
      event: eventId
    });

    res.status(201).json({ message: 'Successfully registered for event', registration });

  } catch (error) {
    // Handle MongoDB's duplicate key error (our compound index)
    // This is a backup if somehow two requests slip through simultaneously
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You are already registered for this event' });
    }
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// GET /api/register/my
// Get all registrations for the currently logged-in student
router.get('/my', protect, async (req, res) => {
  try {
    if (req.user.role === 'admin') {
      return res.status(403).json({ message: 'This route is for students only' });
    }

    // Find all registrations for this student and populate event details
    const registrations = await Registration.find({ student: req.user.id })
      .populate('event')  // Replace event ID with full event object
      .sort({ createdAt: -1 });  // Most recent first

    res.status(200).json(registrations);
  } catch (error) {
    console.error('My registrations error:', error);
    res.status(500).json({ message: 'Server error fetching your registrations' });
  }
});

module.exports = router;