const mongoose = require('mongoose');
const TripOrchestrator = require('./src/orchestrators/TripOrchestrator');
const Vehicle = require('./src/models/Vehicle');
require('dotenv').config();

const testUser = { id: new mongoose.Types.ObjectId() };
const reqBody = {
  origin: {
    displayName: "Bengaluru",
    latitude: 12.9628957,
    longitude: 77.57754,
    placeId: "ChIJbU60yXAWrjsR4E9-UejD3_g",
    address: "Bengaluru, Karnataka",
    source: "google"
  },
  destination: {
    displayName: "Goa",
    latitude: 15.2993265,
    longitude: 74.12399599999999,
    placeId: "ChIJQbc2YxC6vzsRkkDzYv-H-Oo",
    address: "Goa",
    source: "google"
  },
  vehicle_id: "6658b49e172dc73070cd5601",
  current_soc: 100,
  trip_mode: "BALANCED"
};

mongoose.connect(process.env.MONGO_URI).then(async () => {
  let vehicle = await Vehicle.findOne();
  if (vehicle) {
    reqBody.vehicle_id = vehicle._id.toString();
  }

  try {
    const plan = await TripOrchestrator.generateTripPlan(testUser.id, reqBody);
    
    console.log("=== ROUTE RANKING DUMP ===");
    plan.ranked_routes.forEach((route) => {
      const isFeasible = route.risk_level !== 'CRITICAL' || (route.risk_level === 'CRITICAL' && route.journey_plan.length > 2);
      const isStrictlyInfeasible = route.journey_plan.length <= 2 && route.risk_level === 'CRITICAL';
      const chargingStops = route.journey_plan.filter(stop => stop.stop_type === 'CHARGE').length;
      
      console.log(JSON.stringify({
        route_rank: route.route_rank,
        total_distance_km: route.route_data?.legs?.[0]?.distance?.value / 1000,
        isRouteFeasible: !isStrictlyInfeasible,
        charging_stop_count: chargingStops,
        predicted_arrival_soc: route.predicted_arrival_soc,
        rtChargeDurMins: route.charging_duration_minutes,
        rtChargeCost: route.charging_cost_inr,
        recScore: route.recommendation_score
      }));
    });
    
  } catch (err) {
    console.error(err);
  } finally {
    mongoose.disconnect();
  }
});
