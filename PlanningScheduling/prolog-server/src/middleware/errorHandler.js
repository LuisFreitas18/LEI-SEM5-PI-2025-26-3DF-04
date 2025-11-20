const config = require('../../config/server.config');

/**
 * Centralized error handling middleware
 */
function errorHandler(err, req, res, next) {
  console.error('Error:', err);
  
  // Timeout error
  if (err.code === 'ETIMEDOUT' || err.message?.includes('timeout')) {
    return res.status(408).json({
      success: false,
      error: 'Request timeout',
      message: `Prolog execution exceeded ${config.prolog.timeoutMs}ms timeout`,
      suggestion: 'Try using the heuristic algorithm for faster results with large datasets'
    });
  }
  
  // Prolog execution error
  if (err.type === 'PROLOG_ERROR') {
    return res.status(500).json({
      success: false,
      error: 'Prolog execution failed',
      message: err.message,
      details: config.nodeEnv === 'development' ? err.stderr : undefined,
      suggestion: 'Check that vessel data is valid and Prolog scripts are accessible'
    });
  }
  
  // Parse error
  if (err.type === 'PARSE_ERROR') {
    return res.status(500).json({
      success: false,
      error: 'Failed to parse Prolog output',
      message: err.message,
      details: config.nodeEnv === 'development' ? err.output : undefined,
      suggestion: 'This is likely an internal error. Contact support if it persists.'
    });
  }
  
  // Spawn error (Prolog executable not found)
  if (err.code === 'ENOENT') {
    return res.status(500).json({
      success: false,
      error: 'Prolog executable not found',
      message: `Could not find Prolog at: ${config.prolog.executablePath}`,
      suggestion: 'Install SWI-Prolog or set PROLOG_PATH environment variable'
    });
  }
  
  // Generic error
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    error: err.name || 'Internal server error',
    message: err.message || 'An unexpected error occurred',
    stack: config.nodeEnv === 'development' ? err.stack : undefined
  });
}

module.exports = errorHandler;
