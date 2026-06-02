const { AppError } = require('../utils/errors');
const { logWarning } = require('../utils/logging');
const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      logWarning('AuthMiddleware', 'Unauthorized access attempt - Missing Token');
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const token = authHeader.split(' ')[1];
    
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
      req.user = { id: decoded.id };
      next();
    } catch (err) {
      logWarning('AuthMiddleware', 'Unauthorized access attempt - Invalid Token');
      throw new AppError('Invalid or expired token', 401, 'UNAUTHORIZED');
    }
  } catch (error) {
    next(error);
  }
};

module.exports = authMiddleware;
