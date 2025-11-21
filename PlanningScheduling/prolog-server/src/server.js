const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const config = require('../config/server.config');
const schedulingRoutes = require('./routes/scheduling');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: config.cors.origins,
  credentials: true
}));

// Logging middleware
if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
    prolog: {
      executable: config.prolog.executablePath,
      scriptsDir: config.prolog.scriptsDir,
      timeout: config.prolog.timeoutMs
    }
  });
});

// API root
app.get('/api', (req, res) => {
  res.json({
    name: 'Prolog Scheduling Server',
    version: '1.0.0',
    description: 'HTTP server that wraps Prolog scheduling algorithms',
    endpoints: {
      health: '/health',
      schedulingInfo: '/api/scheduling/info',
      optimal: 'POST /api/scheduling/optimal',
      heuristic: 'POST /api/scheduling/heuristic',
      multiCrane: 'POST /api/scheduling/multi-crane',
      compare: 'POST /api/scheduling/compare'
    }
  });
});

// Mount scheduling routes
app.use('/api/scheduling', schedulingRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Not found',
    message: `Route ${req.method} ${req.path} not found`,
    availableEndpoints: [
      '/health',
      '/api',
      '/api/scheduling/info',
      'POST /api/scheduling/optimal',
      'POST /api/scheduling/heuristic',
      'POST /api/scheduling/multi-crane',
      'POST /api/scheduling/compare'
    ]
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
const PORT = config.port;
const server = app.listen(PORT, () => {
  console.log(`🚀 Prolog Scheduling Server running on port ${PORT}`);
  console.log(`📊 Environment: ${config.nodeEnv}`);
  console.log(`🔧 Prolog path: ${config.prolog.executablePath}`);
  console.log(`📁 Scripts directory: ${config.prolog.scriptsDir}`);
  console.log(`⏱️  Timeout: ${config.prolog.timeoutMs}ms`);
  console.log(`🌐 CORS origins: ${config.cors.origins.join(', ')}`);
  console.log(`\n✅ Server is ready to accept requests`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

module.exports = app;
