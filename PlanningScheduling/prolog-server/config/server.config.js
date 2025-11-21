require('dotenv').config();

module.exports = {
  port: process.env.PORT || 8080,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  prolog: {
    executablePath: process.env.PROLOG_PATH || 'swipl',
    scriptsDir: process.env.PROLOG_SCRIPTS_DIR || '../prolog',
    timeoutMs: parseInt(process.env.PROLOG_TIMEOUT_MS) || 30000
  },
  
  limits: {
    maxVessels: parseInt(process.env.MAX_VESSELS) || 50
  },
  
  cors: {
    origins: process.env.CORS_ORIGINS 
      ? process.env.CORS_ORIGINS.split(',').map(o => o.trim())
      : ['http://localhost:5000', 'http://localhost:3000', 'http://localhost:5173']
  }
};
