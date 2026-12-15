const express = require('express');
const cors = require('cors');

// Route Handlers
const authRoutes = require('./routes/authRoutes');
const urlRoutes = require('./routes/urlRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const redirectRoutes = require('./routes/redirectRoutes');

// Middleware
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// Global Middlewares
app.use(cors({
  origin: process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim())
    : true,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'SHAWTY API is running',
    timestamp: new Date().toISOString(),
  });
});

// Mount API Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/urls', urlRoutes);
app.use('/api/analytics', analyticsRoutes);

// Root Redirection Engine (mounted after API routes)
app.use('/', redirectRoutes);

// 404 & Global Error Handling
app.use(notFound);
app.use(errorHandler);

module.exports = app;
