# ENVIRONMENT SETUP

To run the EV-Assist backend, you must create a `.env` file in the `backend/` root directory. The application will strictly refuse to start if any required variables are missing.

## Required Variables

Create a `.env` file containing the following keys:

```env
# Application Server Config
NODE_ENV=development
PORT=5000

# Security
JWT_SECRET=super_secret_jwt_signature_key_2026

# Databases
MONGO_URI=mongodb+srv://admin:password@cluster0.mongodb.net/evassist?retryWrites=true&w=majority

# External APIs
GOOGLE_MAPS_API_KEY=AIzaSy...your_google_maps_key
GOOGLE_PLACES_API_KEY=AIzaSy...your_google_places_key
OPENWEATHER_API_KEY=abcd1234efgh...your_weather_key
OPENCHARGEMAP_API_KEY=1234-abcd-5678...your_ocm_key
```

### Important Notes:
1. **Never commit `.env` to Git.** It is already listed in `.gitignore`.
2. To test the backend locally, copy these variables into a `.env` file and execute `node src/server.js`.
