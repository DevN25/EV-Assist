# PRODUCTION READINESS CHECKLIST

## 1. Environment & Config
- [ ] `.env` file is permanently excluded from Git.
- [ ] Production servers (e.g., AWS, Render, Heroku) use a secure Secrets Manager for environment variables.
- [ ] `NODE_ENV` is explicitly set to `production` to prevent Express from leaking stack traces.

## 2. MongoDB
- [ ] Production Cluster deployed (e.g., MongoDB Atlas).
- [ ] Network Access (IP Whitelisting) limited specifically to the Backend server IPs.
- [ ] `2dsphere` geospatial indexes are confirmed active on `WeatherCache` and `ChargingStation` collections.
- [ ] TTL (Time-to-Live) index confirmed active on `WeatherCache` so old weather data deletes itself.

## 3. External API Keys
- [ ] Google Maps API Key has HTTP/IP restrictions applied in Google Cloud Console.
- [ ] Billing limits are set on OpenWeather and Google APIs to prevent DoS attacks from bankrupting the project.

## 4. Logging & Monitoring
- [ ] `Logger` utility is wired to a persistent log sink (e.g., DataDog, Winston file transports, CloudWatch).
- [ ] A Process Manager (PM2) or Docker Restart Policy is configured to automatically restart the server on `process.exit(1)`.

## 5. Security Enhancements (Post-MVP)
- [ ] **CORS Origins:** Restricted to the exact URLs of the frontend application.
- [ ] **Rate Limiting:** Install `express-rate-limit` on the `/auth` and `/trips` endpoints to prevent brute forcing and API abuse.
- [ ] **Helmet:** Install `helmet` to secure Express HTTP headers.
