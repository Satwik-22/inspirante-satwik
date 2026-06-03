const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/events
// Returns all events, sorted by date ascending
// Anyone logged in can view events
router.get('/', protect, async (req, res) => {
  try {
    // Find all events, sort by date ascending (1 = ascending, -1 = descending)
    const events = await Event.find().sort({ date: 1 });

    // For each event, also count how many registrations it has
    // We use Promise.all to run all count queries in parallel (faster)
    const eventsWithCount = await Promise.all(
      events.map(async (event) => {
        const registrationCount = await Registration.countDocuments({ event: event._id });
        return {
          ...event.toObject(),       // Spread all event fields
          registrationCount          // Add the count
        };
      })
    );

    res.status(200).json(eventsWithCount);
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ message: 'Server error fetching events' });
  }
});

// GET /api/events/:id
// Get a single event by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const registrationCount = await Registration.countDocuments({ event: event._id });

    res.status(200).json({
      ...event.toObject(),
      registrationCount
    });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ message: 'Server error fetching event' });
  }
});

// POST /api/events
// Create a new event — admin only
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { name, date, venue, capacity } = req.body;

    // Validate all required fields
    if (!name || !date || !venue || !capacity) {
      return res.status(400).json({ message: 'Please provide name, date, venue, and capacity' });
    }

    if (capacity < 1) {
      return res.status(400).json({ message: 'Capacity must be at least 1' });
    }

    // Create the event and link it to the admin who created it
    const event = await Event.create({
      name,
      date: new Date(date),   // Convert string to Date object
      venue,
      capacity: parseInt(capacity),
      createdBy: req.user.id  // req.user comes from our auth middleware
    });

    res.status(201).json(event);  // 201 = Created
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ message: 'Server error creating event' });
  }
});

// GET /api/events/:id/registrations
// Get all registrations for a specific event — admin only
router.get('/:id/registrations', protect, adminOnly, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // .populate('student') replaces the student ObjectId with the actual user data
    const registrations = await Registration.find({ event: req.params.id })
      .populate('student', 'name username');  // Only get name and username fields

    res.status(200).json({
      event,
      registrations
    });
  } catch (error) {
    console.error('Get registrations error:', error);
    res.status(500).json({ message: 'Server error fetching registrations' });
  }
});

module.exports = router;