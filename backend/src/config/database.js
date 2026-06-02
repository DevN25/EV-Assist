const mongoose = require('mongoose');
const { logInfo, logError } = require('../utils/logging');

const connectDB = async (mongoUri) => {
  try {
    const conn = await mongoose.connect(mongoUri);
    logInfo('Database', `MongoDB Connected successfully to cluster`);
    return conn;
  } catch (error) {
    logError('Database', 'MongoDB connection failed. Retrying mechanism not yet implemented. Shutting down.', error);
    process.exit(1); // Fail fast
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
    logInfo('Database', 'MongoDB connection cleanly closed');
  } catch (error) {
    logError('Database', 'Error while closing MongoDB connection', error);
  }
};

module.exports = { connectDB, disconnectDB };
