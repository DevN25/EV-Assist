const mongoose = require('mongoose');
const Trip = require('./src/models/Trip');

mongoose.connect('mongodb://localhost:27017/ev_assist').then(async () => {
  const latestTrip = await Trip.findOne().sort({ createdAt: -1 });
  console.log("LATEST TRIP IN DB:");
  console.log("Origin:", latestTrip.origin);
  console.log("Destination:", latestTrip.destination);
  console.log("Total Distance:", latestTrip.total_distance_km);
  console.log("Risk Level:", latestTrip.risk_level);
  console.log("Arrival SOC:", latestTrip.predicted_arrival_soc);
  console.log("Journey Plan Length:", latestTrip.journey_plan?.length);
  console.log("\nJOURNEY PLAN CONTENT:");
  console.log(JSON.stringify(latestTrip.journey_plan, null, 2));
  mongoose.disconnect();
});
