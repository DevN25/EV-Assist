const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const TripOrchestrator = require('./src/orchestrators/TripOrchestrator');
const Vehicle = require('./src/models/Vehicle');
const User = require('./src/models/User');

async function runAudit() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  const user = await User.findOne();
  if (!user) throw new Error("No user found");
  
  // Find two different vehicles
  const vehicles = await Vehicle.find().limit(5);
  if (vehicles.length < 2) throw new Error("Need at least 2 vehicles in DB");

  // Pick the two vehicles with the most different battery capacities
  vehicles.sort((a, b) => a.battery_capacity_kwh - b.battery_capacity_kwh);
  const v1 = vehicles[0]; // Smallest battery
  const v2 = vehicles[vehicles.length - 1]; // Largest battery

  console.log(`Selected Vehicle 1: ${v1.brand} ${v1.model} (Capacity: ${v1.battery_capacity_kwh} kWh, Eff: ${v1.efficiency_kwh_per_100km} kWh/100km)`);
  console.log(`Selected Vehicle 2: ${v2.brand} ${v2.model} (Capacity: ${v2.battery_capacity_kwh} kWh, Eff: ${v2.efficiency_kwh_per_100km} kWh/100km)`);

  const origin = 'Bengaluru, Karnataka, India';
  const destination = 'Goa, India'; // Long route to force charging

  const payloadV1 = {
    origin,
    destination,
    current_soc: 100,
    vehicle_id: v1._id.toString(),
    reserve_soc: 15,
    optimization_mode: 'balanced',
    route_preference: 'balanced',
    charging_strategy: 'fewest_stops',
    min_charger_power_kw: 0,
    preferred_network: 'any'
  };

  const payloadV2 = {
    ...payloadV1,
    vehicle_id: v2._id.toString()
  };

  let report = `# VEHICLE PROFILE VALIDATION AUDIT\n\n`;
  report += `## Route: ${origin} to ${destination}\n\n`;

  for (const [idx, v] of [v1, v2].entries()) {
    const payload = idx === 0 ? payloadV1 : payloadV2;
    console.log(`Testing with ${v.brand} ${v.model}...`);
    try {
      const result = await TripOrchestrator.generateTripPlan(user._id.toString(), payload);
      
      report += `### Vehicle: ${v.brand} ${v.model}\n`;
      report += `- **Battery Capacity:** ${v.battery_capacity_kwh} kWh\n`;
      report += `- **Efficiency:** ${v.efficiency_kwh_per_100km} kWh/100km\n`;
      report += `- **Max DC Charge:** ${v.max_dc_charge_kw || 'N/A'} kW\n\n`;
      
      report += `#### Simulation Results\n`;
      report += `- **Distance:** ${result.route.legs[0].distance.text}\n`;
      report += `- **Duration:** ${result.route.legs[0].duration.text}\n`;
      report += `- **Feasibility:** ${result.isRouteFeasible ? 'Feasible' : 'Infeasible'}\n`;
      report += `- **Risk Level:** ${result.risk_level}\n`;
      report += `- **Arrival SOC (Predicted without charge):** ${result.predicted_arrival_soc ? result.predicted_arrival_soc.toFixed(1) : 0}%\n`;
      report += `- **Energy Required:** ${result.energy_required_kwh ? result.energy_required_kwh.toFixed(1) : 0} kWh\n`;
      
      const chargeStops = result.journey_plan.filter(s => s.stop_type === 'CHARGE');
      report += `- **Charging Stops Required:** ${chargeStops.length}\n`;
      
      if (chargeStops.length > 0) {
        report += `\n**Charging Strategy Breakdown:**\n`;
        chargeStops.forEach((stop, i) => {
          const chargerName = stop.charger?.station_name || stop.charger?.AddressInfo?.Title || 'Unknown Charger';
          const chargerPower = stop.charger?.max_power_kw || 'Unknown';
          report += `  - Stop ${i+1}: ${chargerName} (${chargerPower} kW) for ${stop.duration_minutes || stop.charging_duration_minutes || 'N/A'} mins.\n`;
        });
      }
      
      report += '\n---\n\n';
    } catch (err) {
      console.error(err);
      report += `### Vehicle: ${v.brand} ${v.model}\n- **Error:** ${err.message}\n\n`;
    }
  }

  const fs = require('fs');
  fs.writeFileSync('C:/Users/ambde/.gemini/antigravity/brain/140189ec-ca6d-4895-8802-4c904855f72d/VEHICLE_PROFILE_VALIDATION.md', report);
  console.log('Audit complete. Report written.');
  process.exit(0);
}

runAudit();
