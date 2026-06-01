const mongoose = require('mongoose');

const weatherCacheSchema = new mongoose.Schema({
  geohash_prefix: { type: String, required: true },
  timestamp_block: { type: Date, required: true },
  temperature_c: { type: Number, required: true },
  wind_speed_kmh: { type: Number, required: true },
  precipitation_mm: { type: Number, required: true },
  expireAt: { type: Date, required: true }
}, { timestamps: true });

weatherCacheSchema.index({ expireAt: 1 }, { expireAfterSeconds: 0 });
weatherCacheSchema.index({ geohash_prefix: 1, timestamp_block: 1 });

module.exports = mongoose.model('WeatherCache', weatherCacheSchema);
