// Ensure dotenv runs before anything else so env.js can pick up the values
require('dotenv').config();

const { env } = require('./config/env'); // Fail-fast Zod validation of process.env
const app = require('./app');
const { connectDB, disconnectDB } = require('./config/database');
const { logInfo, logError } = require('./utils/logging');

const PORT = env.PORT || 5000;
let server;

const startServer = async () => {
  try {
    // 1. Environment Validation (Already executed inside config/env.js on require)
    logInfo('Bootstrap', 'Environment variables validated successfully.');

    // 2. Connect to Database
    logInfo('Bootstrap', 'Attempting database connection...');
    await connectDB(env.MONGO_URI);
    
    // 3. Start Express
    server = app.listen(PORT, () => {
      logInfo('Server', `🚀 EV-Assist backend running in ${env.NODE_ENV} mode on port ${PORT}`);
    });

  } catch (error) {
    logError('Bootstrap', 'Fatal error during startup sequence', error);
    process.exit(1);
  }
};

// Handle unhandled promise rejections globally
process.on('unhandledRejection', (err) => {
  logError('Server', 'UNHANDLED REJECTION! Shutting down gracefully...', err);
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

// Graceful Shutdown handling for Docker / PM2
const gracefulShutdown = async (signal) => {
  logInfo('Server', `${signal} received. Initiating graceful shutdown...`);
  if (server) {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  } else {
    await disconnectDB();
    process.exit(0);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Kick off sequence
startServer();
