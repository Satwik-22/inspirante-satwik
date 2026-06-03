const mongoose = require('mongoose');

// This function connects our app to MongoDB
const connectDB = async () => {
  try {
    // mongoose.connect reads the connection string from our .env file
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    // Exit the process if we can't connect — no point running without a database
    process.exit(1);
  }
};

module.exports = connectDB;