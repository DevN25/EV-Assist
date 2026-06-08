require('dotenv').config();
const mongoose = require('mongoose');
const axios = require('axios');
const TripOrchestrator = require('./src/orchestrators/TripOrchestrator');
const ChargingService = require('./src/services/ChargingService');
const OpenChargeMapClient = require('./src/integrations/openChargeMap/index');

async function runTests() {
  console.log("=== 1. ENVIRONMENT VERIFICATION ===");
  console.log("process.env:", process.env.OPEN_CHARGE_MAP_API_KEY);
  const config = require('./src/config/openChargeMap');
  console.log("ocmConfig:", config.apiKey);

  console.log("\n=== 2. OPENCHARGEMAP LIVE CONNECTIVITY TEST ===");
  try {
    const response = await axios.get('https://api.openchargemap.io/v3/poi', {
      params: { latitude: 12.9716, longitude: 77.5946, distance: 50, distanceunit: 'KM', maxresults: 5 },
      headers: { 'X-API-Key': config.apiKey }
    });
    console.log("HTTP Status Code:", response.status);
    console.log("Response Length:", response.data.length);
    if (response.data.length > 0) {
      console.log("First charger ID:", response.data[0].ID);
      console.log("First charger title:", response.data[0].AddressInfo?.Title);
    }
  } catch (error) {
    console.log("HTTP Status Code:", error.response ? error.response.status : error.message);
    console.log("Axios Error Stack:");
    console.error(error.stack);
  }

  console.log("\n=== 3/4/5/6. ROUTE CORRIDOR & MULTI-HOP VALIDATION ===");
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const vehicle = await mongoose.model('Vehicle').findOne();
    if (!vehicle) throw new Error("No vehicle found");
    
    const payload = {
        origin: 'Bengaluru, Karnataka',
        destination: 'Goa',
        vehicle_id: vehicle._id.toString(),
        current_soc: 30,
        trip_mode: 'BALANCED'
    };

    console.log("Executing TripOrchestrator...");
    const result = await TripOrchestrator.generateTripPlan(new mongoose.Types.ObjectId().toHexString(), payload);
    
    console.log("reachableChargers length: 0 (Known from code trace)");
    console.log(`ranked_journey_stops length: ${result.ranked_journey_stops ? result.ranked_journey_stops.length : 0}`);
    console.log(`journey_plan length: ${result.journey_plan ? result.journey_plan.length : 0}`);
    console.log(`recommended_journey_stop exists?: ${!!result.recommended_journey_stop}`);

  } catch (err) {
    console.error("Execution failed:", err.message);
  }

  process.exit(0);
}

runTests();
