const GoogleMapsClient = require('../integrations/googleMaps');
const { logInfo, logError } = require('../utils/logging');
const { AppError } = require('../utils/errors');
// Note: Trip Model would be required here for persistence when saving the route.

const RouteService = {
  getPrimaryRoute: async (origin, destination, waypoints = []) => {
    try {
      const originName = typeof origin === 'object' && origin !== null ? origin.displayName : origin;
      const destinationName = typeof destination === 'object' && destination !== null ? destination.displayName : destination;
      logInfo('RouteService', `Orchestrating primary route from ${originName} to ${destinationName}`);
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
      const originName = typeof origin === 'object' && origin !== null ? origin.displayName : origin;
      const destinationName = typeof destination === 'object' && destination !== null ? destination.displayName : destination;
      logInfo('RouteService', `Fetching alternative routes from ${originName} to ${destinationName}`);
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
  },

  getEvaluatedAlternativeRoutes: async (origin, destination, startTime) => {
    try {
      const originName = typeof origin === 'object' && origin !== null ? origin.displayName : origin;
      const destinationName = typeof destination === 'object' && destination !== null ? destination.displayName : destination;
      logInfo('RouteService', `Fetching and evaluating alternative routes from ${originName} to ${destinationName}`);
      
      let mapData = await GoogleMapsClient.getDirections(origin, destination);
      let allRoutes = mapData.routes || [];

      // If we got fewer than 3 physically distinct routes, try fetching with avoid=tolls to get more
      if (allRoutes.length < 3) {
         try {
            const noTollsData = await GoogleMapsClient.getDirections(origin, destination, [], 'tolls');
            if (noTollsData.routes) {
               const existingPolylines = new Set(allRoutes.map(r => r.overview_polyline.points));
               for (const r of noTollsData.routes) {
                  if (!existingPolylines.has(r.overview_polyline.points)) {
                      allRoutes.push(r);
                      existingPolylines.add(r.overview_polyline.points);
                  }
               }
            }
         } catch (e) { logError('RouteService', 'Error fetching avoid tolls routes', e); }
      }
      
      // If STILL fewer than 3, try avoid=highways
      if (allRoutes.length < 3) {
         try {
            const noHighwaysData = await GoogleMapsClient.getDirections(origin, destination, [], 'highways');
            if (noHighwaysData.routes) {
               const existingPolylines = new Set(allRoutes.map(r => r.overview_polyline.points));
               for (const r of noHighwaysData.routes) {
                  if (!existingPolylines.has(r.overview_polyline.points)) {
                      allRoutes.push(r);
                      existingPolylines.add(r.overview_polyline.points);
                  }
               }
            }
         } catch (e) { logError('RouteService', 'Error fetching avoid highways routes', e); }
      }

      if (allRoutes.length === 0) {
        throw new AppError('No routes found', 404);
      }

      const evaluatedRoutes = await Promise.all(allRoutes.map(async (route, index) => {
         const leg = route.legs[0];
         
         // Traffic Score: Ratio of duration_in_traffic to duration (if available, else 1)
         const durationSecs = leg.duration.value;
         const trafficDurationSecs = leg.duration_in_traffic ? leg.duration_in_traffic.value : durationSecs;
         const trafficDelaySecs = Math.max(0, trafficDurationSecs - durationSecs);
         
         // Elevation Score
         let totalElevationGain = 0;
         let elevationVariance = 0;
         const polyline = route.overview_polyline?.points;
         if (polyline) {
            const elevData = await GoogleMapsClient.getElevation(polyline, 20); // sample 20 points
            if (elevData.status === 'OK' && elevData.results.length > 0) {
               let minElev = elevData.results[0].elevation;
               let maxElev = elevData.results[0].elevation;
               for (let i = 1; i < elevData.results.length; i++) {
                  const el = elevData.results[i].elevation;
                  const prevEl = elevData.results[i-1].elevation;
                  if (el > prevEl) totalElevationGain += (el - prevEl);
                  minElev = Math.min(minElev, el);
                  maxElev = Math.max(maxElev, el);
               }
               elevationVariance = maxElev - minElev;
            }
         }

         return {
            originalRoute: route,
            index,
            distanceKm: leg.distance.value / 1000,
            durationMins: durationSecs / 60,
            trafficDelaySecs,
            totalElevationGain,
            elevationVariance,
            summary: route.summary || `Route ${index + 1}`
         };
      }));

      // Categorize routes
      // 1. Fastest: lowest base duration
      let fastestRoute = evaluatedRoutes.reduce((prev, current) => (prev.durationMins < current.durationMins) ? prev : current);
      
      // 2. Eco-Friendly: lowest elevation variance or gain
      let ecoRoute = evaluatedRoutes.reduce((prev, current) => (prev.totalElevationGain < current.totalElevationGain) ? prev : current);
      
      // 3. Low Traffic: lowest traffic delay
      let lowTrafficRoute = evaluatedRoutes.reduce((prev, current) => (prev.trafficDelaySecs < current.trafficDelaySecs) ? prev : current);

      // If they all point to the same route (e.g. only 1 route returned), we just provide it with a generic label.
      // We map these back to the required format for TripController
      
      const distinctOptions = [];
      const usedIndices = new Set();

      const addOption = (evalRoute, internalMode, displayLabel) => {
         if (!usedIndices.has(evalRoute.index)) {
            usedIndices.add(evalRoute.index);
            distinctOptions.push({
               route: evalRoute.originalRoute,
               internal_mode: internalMode,
               label: displayLabel,
               stats: {
                 distanceKm: evalRoute.distanceKm,
                 durationMins: evalRoute.durationMins,
                 elevationGain: evalRoute.totalElevationGain,
                 summary: evalRoute.summary
               }
            });
         }
      };

      // Order of preference to ensure we show distinct ones if available
      addOption(fastestRoute, 'fastest_trip', 'Fastest Route');
      if (ecoRoute.index !== fastestRoute.index) addOption(ecoRoute, 'balanced', 'Eco-Friendly (Flatter Terrain)');
      if (lowTrafficRoute.index !== fastestRoute.index && lowTrafficRoute.index !== ecoRoute.index) addOption(lowTrafficRoute, 'fewest_stops', 'Low Traffic');

      // Fill in remaining if Google gave 3 routes but our heuristics converged on the same one
      for (const evalRoute of evaluatedRoutes) {
         if (distinctOptions.length >= 3) break;
         if (!usedIndices.has(evalRoute.index)) {
             addOption(evalRoute, distinctOptions.length === 1 ? 'balanced' : 'fewest_stops', 'Alternative Route');
         }
      }

      // If Google returned exactly 2 physical routes, we just return those 2 to avoid confusing the user with identical duplicates.
      // We only fallback to duplication if there is literally only 1 possible physical road (which is extremely rare).
      if (distinctOptions.length === 1) {
         const singleRoute = distinctOptions[0].route;
         const stats = distinctOptions[0].stats;
         distinctOptions[0].label = 'Fastest Overall Trip'; // Rewrite label
         distinctOptions.push({
            route: singleRoute,
            internal_mode: 'fewest_stops',
            label: 'Maximum Range (Fewer Stops)',
            stats
         });
         distinctOptions.push({
            route: singleRoute,
            internal_mode: 'balanced',
            label: 'Balanced (Recommended)',
            stats
         });
      }

      return distinctOptions;
    } catch (error) {
      logError('RouteService', 'Error fetching evaluated routes', error);
      throw error;
    }
  }
};

module.exports = RouteService;
