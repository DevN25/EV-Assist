# BOOTSTRAP REPORT (Phase 2C.9)

## 1. Startup Sequence
The application boots strictly via `server.js` following this guaranteed execution path:
1. `dotenv.config()` reads the local `.env` file.
2. `config/env.js` utilizes Zod to evaluate `process.env`. If a required key (like `MONGO_URI`) is missing, the application **Fails Fast** and immediately calls `process.exit(1)` before attempting to boot any routers or databases.
3. `config/database.js` connects to the MongoDB cluster. If the cluster is unreachable, it logs a fatal error and terminates.
4. `app.js` initializes Express and mounts the CORS, `requestLogger`, and Route registries.
5. The HTTP server binds to the validated `PORT` and begins accepting traffic.

## 2. Dependency Order
`server.js` -> `env.js` -> `database.js` -> `app.js` -> `routes/index.js` -> `middleware`

## 3. Environment Requirements
The entire backend is stateless and heavily dependent on injected secrets. 
*See `ENVIRONMENT_SETUP.md` for required keys.*

## 4. Failure Recovery Strategy
If an asynchronous process (like an HTTP call or DB save) throws an unhandled error and breaks the Node.js event loop, the `process.on('unhandledRejection')` hook captures it. It will securely shut down the TCP server, preventing zombie processes, and exit with code 1. A process manager (like PM2 or Docker Restart Policies) is expected to restart the application.

## 5. Shutdown Strategy
When a termination signal (`SIGTERM` or `SIGINT`) is received (e.g., stopping a Docker container or hitting Ctrl+C):
1. Express stops accepting new HTTP connections.
2. In-flight requests are allowed to finish.
3. The MongoDB connection is gracefully closed.
4. The Node process exits with code 0.
