const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  make: { type: String, required: true },
  model: { type: String, required: true },
  year: { type: Number, required: true },
  battery_capacity_kwh: { type: Number, required: true, min: 1 },
  base_efficiency_wh_km: { type: Number, required: true, min: 1 },
  vehicle_range_km: { type: Number, required: true, min: 1 },
  connector_types: [{
    type: String,
    enum: ['CCS1', 'CCS2', 'CHAdeMO', 'Tesla', 'Type2']
  }],
  max_fast_charge_kw: { type: Number, required: true, min: 1 }
}, { timestamps: true });

vehicleSchema.index({ make: 1, model: 1 });

module.exports = mongoose.model('Vehicle', vehicleSchema);
