const mongoose = require('mongoose');

/**
 * Connect to MongoDB instance using Mongoose.
 * Uses environment variable MONGODB_URI with local fallback.
 */
const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/inkspire';
    const conn = await mongoose.connect(uri);

    console.log(`[Database] MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`[Database Error] Connection failed: ${error.message}`);
    // Do not crash the entire process immediately in development so logs are visible
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};

module.exports = connectDB;
