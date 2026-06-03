const PreferenceOrchestrator = require('../orchestrators/PreferenceOrchestrator');
const { successResponse } = require('../utils/response');

const PreferenceController = {
  getPreferences: async (req, res, next) => {
    try {
      const prefs = await PreferenceOrchestrator.getUserPreferences(req.user.id);
      return successResponse(res, { preferences: prefs }, 200);
    } catch (error) {
      next(error);
    }
  },

  updatePreferences: async (req, res, next) => {
    try {
      const prefs = await PreferenceOrchestrator.updateUserPreferences(req.user.id, req.body);
      return successResponse(res, { message: 'Preferences updated', preferences: prefs }, 200);
    } catch (error) {
      next(error);
    }
  },

  addDestination: async (req, res, next) => {
    try {
      const destinations = await PreferenceOrchestrator.addFavoriteDestination(req.user.id, req.body);
      return successResponse(res, { message: 'Destination added', favorite_destinations: destinations }, 201);
    } catch (error) {
      next(error);
    }
  },

  removeDestination: async (req, res, next) => {
    try {
      const destinations = await PreferenceOrchestrator.removeFavoriteDestination(req.user.id, req.params.destId);
      return successResponse(res, { message: 'Destination removed', favorite_destinations: destinations }, 200);
    } catch (error) {
      next(error);
    }
  }
};

module.exports = PreferenceController;
