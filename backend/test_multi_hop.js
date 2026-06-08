require('dotenv').config();
const mongoose = require('mongoose');
const TripOrchestrator = require('./src/orchestrators/TripOrchestrator');

const testScenarios = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to DB.");

        const scenarios = [
            { name: 'Bengaluru to Goa', origin: 'Bengaluru, Karnataka', destination: 'Goa', soc: 50 },
            { name: 'Bengaluru to Hyderabad', origin: 'Bengaluru, Karnataka', destination: 'Hyderabad, Telangana', soc: 40 },
            { name: 'Bengaluru to Mumbai', origin: 'Bengaluru, Karnataka', destination: 'Mumbai, Maharashtra', soc: 30 }
        ];

        // Hardcoded vehicle ID (TATA NEXON EV)
        const vehicleId = "665c3b487c65f9a1b18d7b32"; // We'll just grab any vehicle from DB
        
        const vehicle = await mongoose.model('Vehicle').findOne();
        if (!vehicle) {
            console.log("No vehicles found in DB.");
            process.exit(1);
        }

        for (const s of scenarios) {
            console.log(`\n=================================================`);
            console.log(`SCENARIO: ${s.name} at SOC ${s.soc}%`);
            
            const payload = {
                origin: s.origin,
                destination: s.destination,
                vehicle_id: vehicle._id,
                current_soc: s.soc,
                trip_mode: 'BALANCED'
            };

            const result = await TripOrchestrator.generateTripPlan(new mongoose.Types.ObjectId().toHexString(), payload);
            
            console.log(`Ranked Journey Stops Count: ${result.ranked_journey_stops?.length || 0}`);
            if (result.ranked_journey_stops && result.ranked_journey_stops.length > 0) {
               console.log("TOPSIS Executed: YES");
               console.log("Recommended Stop:", result.recommended_journey_stop?.charger?.station_name || result.recommended_journey_stop);
            } else {
               console.log("TOPSIS Executed: NO");
            }
            
            const hops = result.journey_plan.filter(h => h.stop_type !== 'START' && h.stop_type !== 'DESTINATION' && h.stop_type !== 'DRIVE');
            console.log(`Amenities/Charging Stops Generated: ${hops.length}`);
            hops.forEach((h, idx) => {
               console.log(`  Hop ${idx+1}: [${h.stop_type}] ${h.reason}`);
            });
        }
        
        console.log("\nTests complete.");
        process.exit(0);

    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

testScenarios();
