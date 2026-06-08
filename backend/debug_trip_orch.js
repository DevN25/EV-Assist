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
  vehicle_id: "6658b49e172dc73070cd5601", // Make sure this matches a real DB vehicle
  current_soc: 100,
  trip_mode: "BALANCED",
  estimated_distance_km: 562.386,
  estimated_duration_hrs: 9.3731,
  estimated_energy_kwh: 78.734
};

mongoose.connect(process.env.MONGO_URI).then(async () => {
  // Try to find the vehicle
  let vehicle = await Vehicle.findOne();
  if (vehicle) {
    reqBody.vehicle_id = vehicle._id.toString();
  }

  console.log("Running TripOrchestrator...");
  try {
    const plan = await TripOrchestrator.generateTripPlan(testUser.id, reqBody);
    console.log("Trip Plan Result:");
    console.log("Total Distance:", plan.route?.legs?.[0]?.distance?.value / 1000);
    console.log("Journey Plan Length:", plan.journey_plan?.length);
    console.log("Arrival SOC:", plan.predicted_arrival_soc);
    console.log("Stops:", JSON.stringify(plan.journey_plan, null, 2));
  } catch (err) {
    console.error(err);
  } finally {
    mongoose.disconnect();
  }
});
