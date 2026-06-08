const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const TripOrchestrator = require('./src/orchestrators/TripOrchestrator');
const Vehicle = require('./src/models/Vehicle');
const User = require('./src/models/User');

async function runValidation() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  const user = await User.findOne();
  if (!user) throw new Error("No user found");
  
  const vehicle = await Vehicle.findOne({ user_id: user._id });
  if (!vehicle) throw new Error("No vehicle found");

  const testCases = [
    { name: 'Bengaluru -> Goa (Default 15% Reserve)', dest: 'Goa, India', reserve: 15, power: 0, mode: 'balanced' },
    { name: 'Bengaluru -> Goa (High 40% Reserve)', dest: 'Goa, India', reserve: 40, power: 0, mode: 'balanced' },
    { name: 'Bengaluru -> Hyderabad (120kW Min Power)', dest: 'Hyderabad, Telangana, India', reserve: 15, power: 120, mode: 'balanced' },
    { name: 'Bengaluru -> Mumbai (Cheapest Optimization)', dest: 'Mumbai, Maharashtra, India', reserve: 15, power: 0, mode: 'cheapest' }
  ];

  let report = `# Recommendation Engine Validation (Phase 4A.8)\n\n`;

  for (const tc of testCases) {
    console.log(`Testing: ${tc.name}`);
    const payload = {
      origin: 'Bengaluru, Karnataka, India',
      destination: tc.dest,
      current_soc: 100,
      vehicle_id: vehicle._id.toString(),
      reserve_soc: tc.reserve,
      optimization_mode: tc.mode,
      route_preference: 'balanced',
      charging_strategy: 'fewest_stops',
      min_charger_power_kw: tc.power,
      preferred_network: 'any'
    };

    try {
      const result = await TripOrchestrator.generateTripPlan(user._id.toString(), payload);
      
      report += `## ${tc.name}\n`;
      report += `- **Distance:** ${result.route.legs[0].distance.text}\n`;
      report += `- **Arrival SOC:** ${result.predicted_arrival_soc ? result.predicted_arrival_soc.toFixed(1) : 0}%\n`;
      report += `- **Reserve Target:** ${result.minimum_safe_soc}%\n`;
      report += `- **Feasibility:** ${result.isRouteFeasible ? 'Feasible' : 'Infeasible'}\n`;
      report += `- **Risk Level:** ${result.risk_level}\n`;
      report += `- **Charging Stops:** ${result.journey_plan.filter(s => s.stop_type === 'CHARGE').length}\n`;
      report += `- **Optimization Mode Used:** ${tc.mode}\n`;
      if (result.recommended_charger) {
          report += `- **Top Charger:** ${result.recommended_charger.station_name || result.recommended_charger.AddressInfo?.Title} (${result.recommended_charger.max_power_kw || result.recommended_charger.connectors?.[0]?.power_kw} kW)\n`;
      }
      report += '\n';
    } catch (err) {
      console.error(err);
      report += `## ${tc.name}\n- **Error:** ${err.message}\n\n`;
    }
  }

  const fs = require('fs');
  fs.writeFileSync('C:/Users/ambde/.gemini/antigravity/brain/140189ec-ca6d-4895-8802-4c904855f72d/RECOMMENDATION_ENGINE_VALIDATION.md', report);
  console.log('Validation complete. Report written.');
  process.exit(0);
}

runValidation();
