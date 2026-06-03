const PreferenceService = require('../services/PreferenceService');
const { logInfo } = require('../utils/logging');

const PreferenceOrchestrator = {
  initializeUser: async (userId) => {
    logInfo('PreferenceOrchestrator', `Initializing defaults for user: ${userId}`);
    return await PreferenceService.createDefaultPreferences(userId);
  },

  getUserPreferences: async (userId) => {
    return await PreferenceService.getPreferences(userId);
  },

  updateUserPreferences: async (userId, updateData) => {
    logInfo('PreferenceOrchestrator', `Updating preferences for user: ${userId}`);
    return await PreferenceService.updatePreferences(userId, updateData);
  },

  addFavoriteDestination: async (userId, destination) => {
    logInfo('PreferenceOrchestrator', `Adding destination for user: ${userId}`);
    return await PreferenceService.addFavoriteDestination(userId, destination);
  },

  removeFavoriteDestination: async (userId, destinationId) => {
    logInfo('PreferenceOrchestrator', `Removing destination for user: ${userId}`);
    return await PreferenceService.removeFavoriteDestination(userId, destinationId);
  }
};

module.exports = PreferenceOrchestrator;
