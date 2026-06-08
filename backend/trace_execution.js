const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const TripOrchestrator = require('./src/orchestrators/TripOrchestrator');
const Vehicle = require('./src/models/Vehicle');
const RouteService = require('./src/services/RouteService');
const ChargingService = require('./src/services/ChargingService');
const RouteCorridorService = require('./src/services/RouteCorridorService');

async function trace() {
  console.log("--- STARTING TRACE: BENGALURU -> GOA ---");

  // Connect to DB temporarily to get a vehicle
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ev_assist');
  
  // Get first vehicle
  const vehicle = await Vehicle.findOne();
  if (!vehicle) throw new Error("No vehicle found");

  const origin = { latitude: 12.9716, longitude: 77.5946, displayName: 'Bengaluru' };
  let destination;
  const destName = process.argv[2] || 'Goa';
  if (destName === 'Hyderabad') destination = { latitude: 17.3850, longitude: 78.4867, displayName: 'Hyderabad' };
  else if (destName === 'Mumbai') destination = { latitude: 19.0760, longitude: 72.8777, displayName: 'Mumbai' };
  else destination = { latitude: 15.2993, longitude: 74.1240, displayName: 'Goa' };

  console.log(`--- STARTING TRACE: BENGALURU -> ${destination.displayName.toUpperCase()} ---`);

  console.log("1. Fetching Route...");
  const primaryRoute = await RouteService.getPrimaryRoute(origin, destination);
  
  const batteryCapacityKwh = vehicle.battery_capacity_kwh;
  const efficiencyKwhPerKm = vehicle.efficiency_kwh_per_100km / 100;
  const currentSoc = 100;
  
  console.log("2. Sampling Route Corridor...");
  const routePolyline = primaryRoute.overview_polyline?.points;
  const decodedPath = RouteCorridorService.decodePolyline(routePolyline);
  
  const sampleIntervalKm = 50;
  let chargersArray = [];
  let uniqueChargerIds = new Set();
  let accumulatedDistKm = 0;
  let nextSampleTargetKm = 0;
  const pointsToSample = [decodedPath[0]];

  for (let i = 1; i < decodedPath.length; i++) {
     const dist = RouteCorridorService.haversineDistance(
         decodedPath[i-1][0], decodedPath[i-1][1], 
         decodedPath[i][0], decodedPath[i][1]
     );
     accumulatedDistKm += dist;
     
     if (accumulatedDistKm >= nextSampleTargetKm) {
         pointsToSample.push(decodedPath[i]);
         nextSampleTargetKm += sampleIntervalKm;
     }
  }

  console.log(`Sampled ${pointsToSample.length} points along the polyline.`);

  for (const pt of pointsToSample) {
     try {
        const rawChargers = await ChargingService.getOptimalChargers([[pt[0], pt[1]]], true);
        const chunk = Array.isArray(rawChargers) ? rawChargers : (rawChargers.chargers || []);
        for (const charger of chunk) {
           const uuid = charger.uuid || charger.ID;
           if (uuid && !uniqueChargerIds.has(uuid)) {
               uniqueChargerIds.add(uuid);
               chargersArray.push(charger);
           }
        }
     } catch (err) {
        console.error("Error fetching chunk:", err);
     }
  }

  console.log(`[TRACE] chargersArray.length = ${chargersArray.length}`);
  
  if (chargersArray.length > 0) {
      console.log(`\n--- FIRST 10 DISCOVERED CHARGERS ---`);
      chargersArray.slice(0, 10).forEach((c, idx) => {
          console.log(`[${idx+1}] ID: ${c.ID || c.uuid} | Power: ${c.max_power_kw || 'N/A'}kW | Status: ${c.status || 'Unknown'} | Lat: ${c.AddressInfo?.Latitude || c.lat}, Lng: ${c.AddressInfo?.Longitude || c.lng}`);
      });
  }

  console.log("\n3. Entering Multi-Hop Engine...");
  const destPolyIndex = decodedPath.length - 1;
  let currentState = { lat: origin.latitude, lng: origin.longitude, soc: currentSoc, polyIndex: 0 };
  const MIN_SAFE_SOC = 20;

  const safeRangeKm = ((currentState.soc - MIN_SAFE_SOC) / 100) * batteryCapacityKwh / efficiencyKwhPerKm;
  console.log(`[TRACE] safeRangeKm = ${safeRangeKm.toFixed(2)}`);

  console.log("Filtering Corridor Chargers...");
  const corridorChargers = RouteCorridorService.filterChargersInCorridor(chargersArray, routePolyline, 5);
  console.log(`[TRACE] corridorChargers.length = ${corridorChargers.length}`);

  if (corridorChargers.length > 0) {
      console.log("\n--- CORRIDOR DISTANCE CALCULATIONS (First 5) ---");
      corridorChargers.slice(0, 5).forEach(c => {
         console.log(`ID: ${c.ID || c.uuid} | lat: ${c.AddressInfo?.Latitude || c.lat}, lng: ${c.AddressInfo?.Longitude || c.lng}`);
      });
  }

  const reachableChargers = corridorChargers.filter(station => {
     const cLat = station.AddressInfo?.Latitude || station.lat;
     const cLng = station.AddressInfo?.Longitude || station.lng;
     const cPolyIndex = RouteCorridorService.findClosestPolylineIndex(cLat, cLng, decodedPath);
     
     // Must be strictly forward progression along polyline
     if (cPolyIndex <= currentState.polyIndex) {
         station._rejectionReason = `Behind or at current position (cPolyIndex ${cPolyIndex} <= current ${currentState.polyIndex})`;
         return false;
     }

     const distToCharger = RouteCorridorService.calculateDistanceAlongPolyline(decodedPath, currentState.polyIndex, cPolyIndex);
     // Must be reachable
     if (distToCharger > safeRangeKm) {
         station._rejectionReason = `Unreachable (Distance ${distToCharger.toFixed(2)} > SafeRange ${safeRangeKm.toFixed(2)})`;
         return false;
     }

     station._polyIndex = cPolyIndex;
     station._distFromCurrent = distToCharger;
     return true;
  });

  console.log(`\n[TRACE] reachableChargers.length = ${reachableChargers.length}`);

  if (reachableChargers.length === 0 && corridorChargers.length > 0) {
     console.log("\n--- REACHABILITY REJECTIONS (First 10 Corridor Chargers) ---");
     corridorChargers.slice(0, 10).forEach(c => {
         console.log(`ID: ${c.ID || c.uuid} | Reason: ${c._rejectionReason}`);
     });
  }

  // Next steps logic trace...
  const generatedCandidates = [];
  for (const station of reachableChargers) {
     generatedCandidates.push(station);
  }
  console.log(`[TRACE] journeyStopCandidates.length = ${generatedCandidates.length}`);
  console.log(`[TRACE] rankedJourneyStops.length = 0 (TOPSIS not executed if candidates 0)`);

  console.log("\n--- TRACE COMPLETE ---");
  await mongoose.disconnect();
}

trace().catch(err => console.error(err));
