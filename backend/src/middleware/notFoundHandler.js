const { AppError } = require('../utils/errors');
const { logWarning } = require('../utils/logging');

const notFoundHandler = (req, res, next) => {
  logWarning('NotFoundHandler', `404 Route Not Found: [${req.method}] ${req.originalUrl}`);
  const error = new AppError(`Route ${req.originalUrl} not found`, 404, 'ROUTE_NOT_FOUND');
  next(error);
};

module.exports = notFoundHandler;
