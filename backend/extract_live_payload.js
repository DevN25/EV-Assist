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
  },
  destination: {
    displayName: "Goa",
    latitude: 15.2993265,
    longitude: 74.12399599999999,
  },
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
    
    // The final recommended route is the one at index 0 of ranked_routes, or the one that maps to finalTripPlan properties
    // Actually, finalTripPlan properties are mapped from recommended route
    console.log("=== LIVE PAYLOAD EXTRACT ===");
    console.log("Total distance:", plan.route?.legs?.[0]?.distance?.value / 1000, "km");
    
    // We can extract properties directly from plan.ranked_routes[0] since they are identical to plan
    const recommended = plan.ranked_routes[0];
    console.log("isRouteFeasible:", recommended.isRouteFeasible);
    console.log("predicted arrival SOC:", recommended.predicted_arrival_soc);
    
    const chargingStops = plan.journey_plan.filter(s => s.stop_type === 'CHARGE' || s.stop_type === 'HOTEL');
    console.log("charging stop count:", chargingStops.length);
    console.log("journey_plan length:", plan.journey_plan.length);
    
    console.log("\nevery stop type in journey_plan:");
    plan.journey_plan.forEach((stop, idx) => {
      console.log(`Stop ${idx}: ${stop.stop_type} - ${stop.reason}`);
    });
    
    console.log("\nfirst 3 charging stops:");
    chargingStops.slice(0, 3).forEach((stop, idx) => {
       console.log(`\nCharge Stop ${idx+1}:`);
       console.log(`- charger ID:`, stop.charger?.uuid || stop.charger?.ID || stop.charger?.id || stop.charger?._id);
       console.log(`- charger name:`, stop.charger?.station_name || stop.charger?.Title);
       console.log(`- latitude:`, stop.charger?.AddressInfo?.Latitude || stop.charger?.lat);
       console.log(`- longitude:`, stop.charger?.AddressInfo?.Longitude || stop.charger?.lng);
       console.log(`- charging power:`, stop.charger?.charger_power_kw);
    });
    
    console.log("\nrecommended_journey_stop top pick:");
    if (plan.recommended_journey_stop) {
       console.log(`- Station:`, plan.recommended_journey_stop.station_name);
       console.log(`- TOPSIS Score:`, plan.recommended_journey_stop.recommendation_score);
    } else {
       console.log("- None");
    }
    
    console.log("\nranked_journey_stops length:", plan.ranked_journey_stops?.length || 0);

  } catch (err) {
    console.error(err);
  } finally {
    mongoose.disconnect();
  }
});
