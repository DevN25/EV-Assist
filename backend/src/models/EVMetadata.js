const mongoose = require('mongoose');

const EVMetadataSchema = new mongoose.Schema({
  make: {
    type: String,
    required: true,
    index: true
  },
  model: {
    type: String,
    required: true,
    index: true
  },
  variant: {
    type: String,
    required: true,
    index: true
  },
  battery_capacity_kwh: {
    type: Number,
    required: true
  },
  rated_range_km: {
    type: Number,
    required: true
  },
  efficiency_kwh_per_100km: {
    type: Number,
    required: true
  },
  max_dc_charge_kw: {
    type: Number,
    required: true
  },
  max_ac_charge_kw: {
    type: Number,
    required: true
  },
  vehicle_segment: {
    type: String,
    required: true
  },
  connector_types: {
    type: [String],
    required: true
  }
}, {
  timestamps: true
});

// Compound index for fast lookups by brand, model, and variant
EVMetadataSchema.index({ make: 1, model: 1, variant: 1 }, { unique: true });

module.exports = mongoose.model('EVMetadata', EVMetadataSchema);
