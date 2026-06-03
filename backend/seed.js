require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Event = require('./models/Event');
const Registration = require('./models/Registration');

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('Connected to database...');

    // Clear existing data so we can re-run the seed cleanly
    await User.deleteMany({});
    await Event.deleteMany({});
    await Registration.deleteMany({});
    console.log('Cleared existing data...');

    // Hash password — bcrypt.hash(password, saltRounds)
    // Salt rounds = 10 is a standard secure value
    // We hash passwords so they're never stored as plain text
    const adminPassword = await bcrypt.hash('inspirante2026', 10);
    const studentPassword = await bcrypt.hash('student123', 10);

    // Create admin user
    const admin = await User.create({
      name: 'Administrator',
      username: 'admin',
      password: adminPassword,
      role: 'admin'
    });
    console.log('Admin created...');

    // Create all 11 student users
    const studentsData = [
      { name: 'Asha Rao',      username: 'asha.rao' },
      { name: 'Ravi Shetty',   username: 'ravi.shetty' },
      { name: 'Meera Nair',    username: 'meera.nair' },
      { name: 'Kiran Bhat',    username: 'kiran.bhat' },
      { name: 'Divya Kamath',  username: 'divya.kamath' },
      { name: 'Suresh Pai',    username: 'suresh.pai' },
      { name: 'Ananya Hegde',  username: 'ananya.hegde' },
      { name: 'Rohan Shenoy',  username: 'rohan.shenoy' },
      { name: 'Nisha Prabhu',  username: 'nisha.prabhu' },
      { name: 'Tejas Mallya',  username: 'tejas.mallya' },
      { name: 'Priya Bangera', username: 'priya.bangera' }
    ];

    const students = await User.insertMany(
      studentsData.map(s => ({
        ...s,
        password: studentPassword,
        role: 'student'
      }))
    );
    console.log(`${students.length} students created...`);

    // Create the 5 sample events
    const eventsData = [
      {
        name: 'Tech Symposium 2026',
        date: new Date('2026-07-10'),
        venue: 'Main Auditorium',
        capacity: 120
      },
      {
        name: 'Hackathon',
        date: new Date('2026-07-15'),
        venue: 'Lab Block C',
        capacity: 40
      },
      {
        name: 'Cultural Fest',
        date: new Date('2026-07-20'),
        venue: 'Open Amphitheatre',
        capacity: 300
      },
      {
        name: 'Workshop: React Basics',
        date: new Date('2026-07-22'),
        venue: 'Seminar Hall 2',
        capacity: 30
      },
      {
        name: 'Placement Prep Talk',
        date: new Date('2026-07-25'),
        venue: 'Main Auditorium',
        capacity: 200
      }
    ];

    const events = await Event.insertMany(
      eventsData.map(e => ({
        ...e,
        createdBy: admin._id  // Link all events to the admin
      }))
    );
    console.log(`${events.length} events created...`);

    console.log('\n✅ Database seeded successfully!');
    console.log('\nYou can now log in with:');
    console.log('  Admin    → username: admin       | password: inspirante2026');
    console.log('  Student  → username: asha.rao    | password: student123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();