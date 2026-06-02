const GoogleMapsClient = require('../integrations/googleMaps');
const { logInfo, logError } = require('../utils/logging');
const { AppError } = require('../utils/errors');
// Note: Trip Model would be required here for persistence when saving the route.

const RouteService = {
  getPrimaryRoute: async (origin, destination, waypoints = []) => {
    try {
      logInfo('RouteService', `Orchestrating primary route from ${origin} to ${destination}`);
      // Delegate to Integration Client
      const mapData = await GoogleMapsClient.getDirections(origin, destination, waypoints);
      
      // If no routes found
      if (!mapData.routes || mapData.routes.length === 0) {
        throw new AppError('No routes found between provided locations', 404, 'ROUTE_NOT_FOUND');
      }

      // Return the best/first route
      return mapData.routes[0];
    } catch (error) {
      logError('RouteService', 'Error in getPrimaryRoute', error);
      throw error;
    }
  },

  getAlternativeRoutes: async (origin, destination) => {
    try {
      logInfo('RouteService', 'Fetching alternative routes for comparison');
      const mapData = await GoogleMapsClient.getDirections(origin, destination);
      
      if (!mapData.routes || mapData.routes.length <= 1) {
        return []; // No alternatives
      }

      // Exclude primary route, return the rest
      return mapData.routes.slice(1);
    } catch (error) {
      logError('RouteService', 'Error fetching alternative routes', error);
      throw error;
    }
  }
};

module.exports = RouteService;
