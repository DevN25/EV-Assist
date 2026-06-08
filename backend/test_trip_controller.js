const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const TripController = require('./src/controllers/TripController');
const Vehicle = require('./src/models/Vehicle');

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ev_assist');
  
  const vehicle = await Vehicle.findOne();
  
  const req = {
    user: { id: new mongoose.Types.ObjectId() },
    body: {
      origin: { latitude: 12.9716, longitude: 77.5946, displayName: 'Bengaluru' },
      destination: { latitude: 15.2993, longitude: 74.1240, displayName: 'Goa' },
      vehicle_id: vehicle._id.toString(),
      current_soc: 50,
      trip_mode: 'BALANCED'
    }
  };
  
  const res = {
    status: function(code) { this.statusCode = code; return this; },
    json: function(data) {
      console.log(`\n--- BEGIN PAYLOAD ---`);
      console.log(JSON.stringify(data.data.journey_plan, null, 2));
      console.log(`\nStops generated in Payload: ${data.data.journey_plan?.length}`);
      console.log(`Total distance: ${data.data.total_distance_km}`);
      console.log(`Arrival SOC: ${data.data.predicted_arrival_soc}`);
      console.log(`Risk Level: ${data.data.risk_level}`);
      process.exit(0);
    }
  };
  
  const next = function(err) {
    console.error("Error in Controller:", err);
  };
  
  await TripController.createTripPlan(req, res, next);
  await mongoose.disconnect();
}

run().catch(console.error);
