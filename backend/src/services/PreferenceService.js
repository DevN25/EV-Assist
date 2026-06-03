const UserPreference = require('../models/UserPreference');
const { AppError } = require('../utils/errors');
const { logError } = require('../utils/logging');

const PreferenceService = {
  createDefaultPreferences: async (userId) => {
    try {
      const prefs = await UserPreference.create({ user_id: userId });
      return prefs;
    } catch (err) {
      logError('PreferenceService', 'Failed to create default preferences', err);
      throw new AppError('Failed to create preferences', 500, 'PREF_ERROR');
    }
  },

  getPreferences: async (userId) => {
    try {
      let prefs = await UserPreference.findOne({ user_id: userId }).populate('default_vehicle_id');
      if (!prefs) {
        prefs = await PreferenceService.createDefaultPreferences(userId);
      }
      return prefs;
    } catch (err) {
      logError('PreferenceService', 'Failed to fetch preferences', err);
      throw new AppError('Failed to fetch preferences', 500, 'PREF_ERROR');
    }
  },

  updatePreferences: async (userId, updateData) => {
    try {
      const prefs = await UserPreference.findOneAndUpdate(
        { user_id: userId },
        { $set: updateData },
        { new: true, upsert: true, runValidators: true }
      ).populate('default_vehicle_id');
      return prefs;
    } catch (err) {
      logError('PreferenceService', 'Failed to update preferences', err);
      throw new AppError('Failed to update preferences', 500, 'PREF_ERROR');
    }
  },

  addFavoriteDestination: async (userId, destination) => {
    try {
      const prefs = await UserPreference.findOneAndUpdate(
        { user_id: userId },
        { $push: { favorite_destinations: destination } },
        { new: true, upsert: true }
      );
      return prefs.favorite_destinations;
    } catch (err) {
      logError('PreferenceService', 'Failed to add destination', err);
      throw new AppError('Failed to add destination', 500, 'PREF_ERROR');
    }
  },

  removeFavoriteDestination: async (userId, destinationId) => {
    try {
      const prefs = await UserPreference.findOneAndUpdate(
        { user_id: userId },
        { $pull: { favorite_destinations: { _id: destinationId } } },
        { new: true }
      );
      return prefs.favorite_destinations;
    } catch (err) {
      logError('PreferenceService', 'Failed to remove destination', err);
      throw new AppError('Failed to remove destination', 500, 'PREF_ERROR');
    }
  }
};

module.exports = PreferenceService;
