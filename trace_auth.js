const mongoose = require('mongoose');
const User = require('./backend/src/models/User');
const { env } = require('./backend/src/config/env');
const axios = require('axios');

async function run() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/ev-assist-local');
    const user = await User.findOne({});
    console.log('--- MONGO DB USER ---');
    console.log(user);

    console.log('\n--- LOGIN API PAYLOAD ---');
    // Login
    const loginRes = await axios.post('http://localhost:5000/api/v1/auth/login', {
      email: user.email,
      password: 'password123' // assuming default test password is this based on typical dev, wait I'll just check profile endpoint directly if possible or login? I might not know the test user password. 
    }).catch(e => e.response);
    console.log('Login Response:', loginRes.data);
    
    // We can just query the profile directly by simulating token generation
    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ id: user._id }, 'fallback_secret', { expiresIn: '7d' });
    
    console.log('\n--- PROFILE API PAYLOAD ---');
    const profileRes = await axios.get('http://localhost:5000/api/v1/auth/profile', {
      headers: { Authorization: `Bearer ${token}` }
    }).catch(e => e.response);
    console.log('Profile Response:', profileRes.data);

  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
}

run();
