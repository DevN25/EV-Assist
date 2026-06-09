const express = require('express');
const cors = require('cors');
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const notFoundHandler = require('./middleware/notFoundHandler');
const routes = require('./routes/index');

const app = express();

// 1. Built-in & 3rd-party Middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cors());

// 2. Custom Tracking Middleware
app.use(requestLogger);

// 3. API Routes Registry
app.use('/api/v1', routes);

// 4. Fallback 404 Route Handler
app.use(notFoundHandler);

// 5. Global Error Handler (Must be strictly last in the chain)
app.use(errorHandler);

module.exports = app;
