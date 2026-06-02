const { successResponse } = require('../utils/response');
const AuthOrchestrator = require('../orchestrators/AuthOrchestrator');

const AuthController = {
  register: async (req, res, next) => {
    try {
      const user = await AuthOrchestrator.registerUser(req.body);
      
      return successResponse(res, { message: 'User registered successfully', user }, 201);
    } catch (error) {
      next(error); 
    }
  },

  login: async (req, res, next) => {
    try {
      const token = await AuthOrchestrator.loginUser(req.body.email, req.body.password);
      return successResponse(res, { token }, 200);
    } catch (error) {
      next(error);
    }
  },

  getProfile: async (req, res, next) => {
    try {
      const profile = await AuthOrchestrator.getUserProfile(req.user.id);
      return successResponse(res, { id: req.user.id, profile }, 200);
    } catch (error) {
      next(error);
    }
  }
};

module.exports = AuthController;
