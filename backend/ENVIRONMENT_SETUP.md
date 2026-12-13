# ENVIRONMENT SETUP

To run the EV-Assist backend, copy `backend/.env.example` to `backend/.env`. The application validates all required variables with Zod in `src/config/env.js` and refuses to start if any are missing.

## Required Variables

Create a `.env` file containing the following keys:

```env
# Application Server Config
NODE_ENV=development
PORT=5000

# Security (minimum 16 characters)
JWT_SECRET=change_this_to_a_long_random_secret_key

# Databases
MONGO_URI=mongodb://127.0.0.1:27017/evassist

# External APIs (GOOGLE_MAPS_API_KEY is also used for Google Places)
GOOGLE_MAPS_API_KEY=AIzaSy...your_google_maps_key
OPEN_WEATHER_API_KEY=abcd1234efgh...your_weather_key
OPEN_CHARGE_MAP_API_KEY=1234-abcd-5678...your_ocm_key
```

### Important Notes:
1. **Never commit `.env` to Git.** It is already listed in `.gitignore`.
2. To test the backend locally, copy `.env.example` into `.env`, fill in your values, run `npm run seed` (for a fresh database), and execute `npm start`.
