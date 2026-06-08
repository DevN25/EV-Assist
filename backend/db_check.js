const mongoose = require('mongoose');
require('dotenv').config({ path: 'C:/Dev/final year prroject/EV charger(travel planner and assist)/backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  const Trip = require('C:/Dev/final year prroject/EV charger(travel planner and assist)/backend/src/models/Trip');
  const savedTrip = await Trip.findById('6a247303ccd95ad7f0e03e7e');
  console.log("\n=== 2. CHECKING DATABASE ===");
  if (!savedTrip) {
      console.log("Trip not found");
  } else {
      const obj = savedTrip.toObject();
      console.log("Found Trip ID:", obj._id);
      console.log("DB total_distance_km:", obj.total_distance_km);
      console.log("DB predicted_arrival_soc:", obj.predicted_arrival_soc);
      console.log("DB journey_plan length:", obj.journey_plan?.length);
  }
  await mongoose.disconnect();
}
run();
