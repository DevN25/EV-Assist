class AppError extends Error {
  constructor(message, statusCode, errorCode) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

class ValidationError extends AppError {
  constructor(message) {
    super(message, 400, 'VALIDATION_ERROR');
  }
}

class ExternalAPIError extends AppError {
  constructor(message) {
    super(message, 502, 'EXTERNAL_API_ERROR');
  }
}

module.exports = {
  AppError,
  ValidationError,
  ExternalAPIError
};
