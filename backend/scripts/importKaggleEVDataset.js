require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const EVMetadata = require('../src/models/EVMetadata');

const importKaggleData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/evassist');
    console.log('MongoDB Connected for Real Kaggle EV Data Import...');

    const results = [];
    const uniqueKeys = new Set();
    let duplicatesRemoved = 0;

    const sourcePath = path.join(__dirname, '../src/data/actual_ev_dataset_2025.csv');
    const stats = fs.statSync(sourcePath);
    console.log(`Source dataset filename: actual_ev_dataset_2025.csv`);
    console.log(`File size: ${stats.size} bytes`);

    fs.createReadStream(sourcePath)
      .pipe(csv())
      .on('data', (data) => {
        const make = (data['Brand'] || 'Unknown').trim();
        const model = (data['Model'] || 'Unknown').trim();
        const variant = (data['Variant'] || 'Standard').trim();

        const compositeKey = `${make}-${model}-${variant}`.toLowerCase();
        if (uniqueKeys.has(compositeKey)) {
          duplicatesRemoved++;
          return;
        }
        uniqueKeys.add(compositeKey);

        let battery = parseFloat(data['Battery Capacity (kWh)']) || 50;
        let range = parseFloat(data['Range (km)']) || 300;
        
        let efficiencyWh = parseFloat(data['Efficiency (Wh/km)']);
        let efficiency = !isNaN(efficiencyWh) ? efficiencyWh / 10.0 : 15.0; // Normalize Wh/km to kWh/100km
        
        let dcCharge = parseFloat(data['Fast Charging Power (kW)']) || 50;
        let acCharge = parseFloat(data['AC Charging (kW)']) || 11;
        let segment = data['Segment'] || 'Unknown';

        results.push({
          make,
          model,
          variant,
          battery_capacity_kwh: battery,
          rated_range_km: range,
          efficiency_kwh_per_100km: efficiency,
          max_dc_charge_kw: dcCharge,
          max_ac_charge_kw: acCharge,
          vehicle_segment: segment,
          connector_types: ['CCS2']
        });
      })
      .on('end', async () => {
        console.log(`Total raw records parsed: ${results.length + duplicatesRemoved}`);
        
        await EVMetadata.deleteMany({});
        console.log('Cleared existing EV metadata...');

        await EVMetadata.insertMany(results);
        console.log(`Successfully imported ${results.length} EV models into MongoDB!`);
        
        const count = await EVMetadata.countDocuments();
        console.log(`Final MongoDB Collection Count: ${count}`);
        
        const brands = [...new Set(results.map(r => r.make))];
        const models = [...new Set(results.map(r => r.model))];
        const variants = [...new Set(results.map(r => r.variant))];
        
        console.log(`Total brands detected: ${brands.length}`);
        console.log(`Total models detected: ${models.length}`);
        console.log(`Total variants detected: ${variants.length}`);
        console.log(`First 20 brands discovered:`, brands.slice(0, 20).join(', '));

        process.exit();
      });

  } catch (error) {
    console.error('Error importing EV data:', error);
    process.exit(1);
  }
};

importKaggleData();
