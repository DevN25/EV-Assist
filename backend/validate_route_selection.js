const mongoose = require('mongoose');
const TripOrchestrator = require('./src/orchestrators/TripOrchestrator');
const Vehicle = require('./src/models/Vehicle');
require('dotenv').config();

const testUser = { id: new mongoose.Types.ObjectId() };

const scenarios = [
  {
    name: "Bengaluru -> Goa",
    origin: {
      displayName: "Bengaluru",
      latitude: 12.9628957,
      longitude: 77.57754,
    },
    destination: {
      displayName: "Goa",
      latitude: 15.2993265,
      longitude: 74.12399599999999,
    }
  },
  {
    name: "Bengaluru -> Hyderabad",
    origin: {
      displayName: "Bengaluru",
      latitude: 12.9628957,
      longitude: 77.57754,
    },
    destination: {
      displayName: "Hyderabad",
      latitude: 17.385044,
      longitude: 78.486671,
    }
  },
  {
    name: "Bengaluru -> Mumbai",
    origin: {
      displayName: "Bengaluru",
      latitude: 12.9628957,
      longitude: 77.57754,
    },
    destination: {
      displayName: "Mumbai",
      latitude: 19.075983,
      longitude: 72.877655,
    }
  }
];

mongoose.connect(process.env.MONGO_URI).then(async () => {
  let vehicle = await Vehicle.findOne();
  
  for (const s of scenarios) {
    const reqBody = {
      origin: s.origin,
      destination: s.destination,
      current_soc: 100,
      trip_mode: "BALANCED"
    };
    if (vehicle) {
      reqBody.vehicle_id = vehicle._id.toString();
    }

    try {
      console.log(`\n=== Testing ${s.name} ===`);
      const plan = await TripOrchestrator.generateTripPlan(testUser.id, reqBody);
      
      const recommended = plan.ranked_routes[0];
      const distance = recommended.route_data?.legs?.[0]?.distance?.value / 1000;
      const stops = recommended.journey_plan.filter(stop => stop.stop_type === 'CHARGE').length;
      
      console.log(`Route Distance: ${distance} km`);
      console.log(`Charging Stop Count: ${stops}`);
      console.log(`Arrival SOC: ${recommended.predicted_arrival_soc}%`);
      console.log(`Recommendation isFeasible: ${recommended.isRouteFeasible}`);
      console.log(`recScore: ${recommended.recommendation_score}`);
      
      let allPassed = true;
      if (!recommended.isRouteFeasible && plan.ranked_routes.some(r => r.isRouteFeasible)) {
        console.error("FAIL: Recommended route is infeasible but a feasible one exists!");
        allPassed = false;
      }
      
    } catch (err) {
      console.error(err);
    }
  }
  mongoose.disconnect();
});
