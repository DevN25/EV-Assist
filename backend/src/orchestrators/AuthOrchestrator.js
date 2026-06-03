const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { env } = require('../config/env');
const { logInfo, logError } = require('../utils/logging');
const { AppError } = require('../utils/errors');

const AuthOrchestrator = {
  registerUser: async (userData) => {
    try {
      logInfo('AuthOrchestrator', `Registering new user: ${userData.email}`);
      
      const existingUser = await User.findOne({ email: userData.email });
      if (existingUser) {
        throw new AppError('Email already in use', 409, 'USER_EXISTS');
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(userData.password, salt);

      const user = await User.create({
        full_name: userData.full_name,
        email: userData.email,
        password_hash: hashedPassword
      });

      const PreferenceOrchestrator = require('./PreferenceOrchestrator');
      await PreferenceOrchestrator.initializeUser(user._id);

      return { id: user._id, email: user.email, full_name: user.full_name };
    } catch (error) {
      logError('AuthOrchestrator', 'Failed to register user', error);
      if (error instanceof AppError) throw error;
      throw new AppError('Registration failed', 500, 'AUTH_ERROR');
    }
  },

  loginUser: async (email, password) => {
    try {
      logInfo('AuthOrchestrator', `Logging in user: ${email}`);
      
      const user = await User.findOne({ email });
      if (!user) {
        throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
      }

      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
      }

      const token = jwt.sign(
        { id: user._id }, 
        process.env.JWT_SECRET || 'fallback_secret', 
        { expiresIn: '7d' }
      );
      
      return token;
    } catch (error) {
      logError('AuthOrchestrator', 'Failed to login user', error);
      if (error instanceof AppError) throw error;
      throw new AppError('Login failed', 500, 'AUTH_ERROR');
    }
  },
  
  getUserProfile: async (userId) => {
    try {
      const user = await User.findById(userId).select('-password_hash');
      if (!user) throw new AppError('User not found', 404, 'NOT_FOUND');
      
      const PreferenceOrchestrator = require('./PreferenceOrchestrator');
      const preferences = await PreferenceOrchestrator.getUserPreferences(userId);
      
      return { ...user.toObject(), preferences };
    } catch (error) {
       logError('AuthOrchestrator', 'Failed to fetch profile', error);
       if (error instanceof AppError) throw error;
       throw new AppError('Profile fetch failed', 500, 'AUTH_ERROR');
    }
  }
};

module.exports = AuthOrchestrator;
