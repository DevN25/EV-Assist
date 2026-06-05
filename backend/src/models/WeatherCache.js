const mongoose = require('mongoose');

const weatherCacheSchema = new mongoose.Schema({
  location: {
    type: { type: String, enum: ['Point'], required: true },
    coordinates: { type: [Number], required: true }
  },
  temperature_c: { type: Number, required: true },
  precipitation_mm: { type: Number, required: true },
  weather_conditions: { type: String },
  expireAt: { type: Date, default: () => Date.now() + 1000 * 60 * 60 } // Default 1 hour TTL
}, { timestamps: true });

weatherCacheSchema.index({ expireAt: 1 }, { expireAfterSeconds: 0 });
weatherCacheSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('WeatherCache', weatherCacheSchema);
