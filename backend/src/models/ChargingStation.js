const mongoose = require('mongoose');

const chargingStationSchema = new mongoose.Schema({
  external_api_id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  operator: { type: String, required: true },
  location: {
    type: { type: String, enum: ['Point'], required: true },
    coordinates: { 
      type: [Number], 
      required: true,
      validate: {
        validator: function(v) { return v.length === 2 && v[0] >= -180 && v[0] <= 180 && v[1] >= -90 && v[1] <= 90; },
        message: 'Coordinates must be valid [longitude, latitude]'
      }
    }
  },
  connectors: [{
    type: { type: String },
    power_kw: { type: Number }
  }],
  status: { type: String, enum: ['Operational', 'Offline', 'In-Use', 'Unknown'], default: 'Unknown' },
  last_verified: { type: Date },
  last_status_update: { type: Date }
}, { timestamps: true });

chargingStationSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('ChargingStation', chargingStationSchema);
