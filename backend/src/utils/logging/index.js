// Simple console logger for Phase 2C.3. Will integrate Winston in future config if needed.
const logInfo = (context, message, data = {}) => {
  console.log(`[INFO] [${new Date().toISOString()}] [${context}] ${message}`, data);
};

const logWarning = (context, message, data = {}) => {
  console.warn(`[WARN] [${new Date().toISOString()}] [${context}] ${message}`, data);
};

const logError = (context, message, error = null) => {
  console.error(`[ERROR] [${new Date().toISOString()}] [${context}] ${message}`, error);
};

module.exports = {
  logInfo,
  logWarning,
  logError
};
