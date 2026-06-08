const mongoose = require('mongoose');
const axios = require('axios');
const jwt = require('jsonwebtoken');
require('dotenv').config({ path: 'C:/Dev/final year prroject/EV charger(travel planner and assist)/backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  const User = require('C:/Dev/final year prroject/EV charger(travel planner and assist)/backend/src/models/User');
  const Vehicle = require('C:/Dev/final year prroject/EV charger(travel planner and assist)/backend/src/models/Vehicle');
  let user = await User.findOne();
  if (!user) {
     user = await User.create({ name: 'Test', email: 'test@example.com', password: 'password', role: 'user' });
  }
  let vehicle = await Vehicle.findOne();

  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

  console.log("=== EXECUTING FRESH ROUTE REQUEST ===");
  try {
    const res = await axios.post('http://localhost:5000/api/v1/trips/plan', {
        vehicle_id: vehicle._id.toString(),
        origin: { displayName: "Bengaluru", latitude: 12.9628957, longitude: 77.57754 },
        destination: { displayName: "Goa", latitude: 15.2993265, longitude: 74.12399599999999 },
        current_soc: 100,
        trip_mode: "BALANCED"
    }, {
        headers: { Authorization: `Bearer ${token}` }
    });
    
    const data = res.data;
    
    if (data && data.success) {
       const plan = data.data.tripPlan;
       console.log("total_distance_km:", plan.total_distance_km);
       console.log("predicted_arrival_soc:", plan.predicted_arrival_soc);
       console.log("journey_plan length:", plan.journey_plan?.length);
       const chargingStops = plan.journey_plan?.filter(s => s.stop_type === 'CHARGE' || s.stop_type === 'HOTEL') || [];
       console.log("charging stop count:", chargingStops.length);
       console.log("risk_level:", plan.risk_level);
       
       console.log("\nFirst 5 journey_plan entries:");
       const first5 = plan.journey_plan?.slice(0, 5) || [];
       first5.forEach((stop, i) => {
         console.log(`\nEntry ${i}:`);
         console.log(`- type:`, stop.stop_type);
         if (stop.stop_type === 'START' || stop.stop_type === 'DESTINATION') {
             console.log(`- name:`, stop.location?.displayName);
             console.log(`- lat:`, stop.location?.latitude);
             console.log(`- lng:`, stop.location?.longitude);
         } else if (stop.stop_type === 'CHARGE' || stop.stop_type === 'HOTEL') {
             console.log(`- name:`, stop.charger?.station_name);
             console.log(`- lat:`, stop.charger?.lat || 'undefined');
             console.log(`- lng:`, stop.charger?.lng || 'undefined');
         } else {
             console.log(`- name:`, stop.reason);
         }
       });
    } else {
       console.log("API Error:", data);
    }
  } catch (err) {
    console.error("Fetch failed:", err.message);
    if(err.response) console.log(err.response.data);
  } finally {
     await mongoose.disconnect();
  }
}
run();
