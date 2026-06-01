const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    match: [/^\S+@\S+\.\S+$/, 'Please use a valid email address.']
  },
  password_hash: {
    type: String,
    required: true
  },
  full_name: {
    type: String,
    required: true,
    minlength: 2
  },
  saved_vehicles: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle'
  }],
  preferences: {
    max_anxiety_tolerance: { type: Number, min: 0, max: 100, default: 50 },
    preferred_poi_types: { type: [String], default: ['food', 'rest_stop'] }
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
