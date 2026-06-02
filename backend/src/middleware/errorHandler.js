const { errorResponse } = require('../utils/response');
const { logError } = require('../utils/logging');

const errorHandler = (err, req, res, next) => {
  // Extract error details
  const statusCode = err.statusCode || 500;
  const errorCode = err.errorCode || 'INTERNAL_SERVER_ERROR';
  const message = err.message || 'An unexpected error occurred';

  // Log the raw error securely on the backend
  logError('GlobalErrorHandler', `[${req.method}] ${req.originalUrl} - ${message}`, err.stack);

  // Use ResponseFormatter to send sanitized JSON to client
  return errorResponse(res, message, errorCode, statusCode);
};

module.exports = errorHandler;
