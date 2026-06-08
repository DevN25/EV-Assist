const mongoose = require('mongoose');
const Trip = require('./src/models/Trip');

mongoose.connect('mongodb://localhost:27017/evassist').then(async () => {
  const latestTrips = await Trip.find().sort({ createdAt: -1 }).limit(5);
  console.log(`Found ${latestTrips.length} recent trips.`);
  
  latestTrips.forEach((trip, idx) => {
    console.log(`\n--- TRIP ${idx + 1} ---`);
    console.log("Created At:", trip.createdAt);
    console.log("Total Distance:", trip.total_distance_km);
    console.log("Origin:", trip.origin);
    console.log("Destination:", trip.destination);
    console.log("Journey Plan Length:", trip.journey_plan?.length);
    if (trip.journey_plan && trip.journey_plan.length <= 2) {
      console.log("Payload:", JSON.stringify(trip.journey_plan));
    }
  });
  
  mongoose.disconnect();
});
