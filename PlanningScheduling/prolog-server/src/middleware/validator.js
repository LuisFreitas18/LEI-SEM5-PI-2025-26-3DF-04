const config = require('../../config/server.config');

/**
 * Validates scheduling request body
 */
function validateSchedulingRequest(req, res, next) {
  const { date, vessels } = req.body;
  
  // DEBUG: Log the received request body
  console.log('🔍 [Validator] Received request body:', JSON.stringify(req.body, null, 2));
  
  // Validate date
  if (!date) {
    return res.status(400).json({
      success: false,
      error: 'Missing required field: date',
      message: 'Date must be provided in YYYY-MM-DD format'
    });
  }
  
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(date)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid date format',
      message: 'Date must be in YYYY-MM-DD format (e.g., 2025-11-20)'
    });
  }
  
  // Validate vessels array
  if (!vessels || !Array.isArray(vessels)) {
    return res.status(400).json({
      success: false,
      error: 'Missing or invalid vessels array',
      message: 'Vessels must be an array of vessel objects'
    });
  }
  
  if (vessels.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Empty vessels array',
      message: 'At least one vessel is required'
    });
  }
  
  if (vessels.length > config.limits.maxVessels) {
    return res.status(400).json({
      success: false,
      error: 'Too many vessels',
      message: `Maximum ${config.limits.maxVessels} vessels allowed, got ${vessels.length}`
    });
  }
  
  // Validate each vessel
  for (let i = 0; i < vessels.length; i++) {
    const vessel = vessels[i];
    const vesselErrors = [];
    
    if (!vessel.vesselId) {
      vesselErrors.push('vesselId is required');
    }
    
    if (!vessel.arrivalTime) {
      vesselErrors.push('arrivalTime is required');
    } else if (!isValidISO8601(vessel.arrivalTime)) {
      vesselErrors.push('arrivalTime must be in ISO 8601 format (e.g., 2025-11-20T08:00:00Z)');
    }
    
    if (!vessel.desiredDepartureTime) {
      vesselErrors.push('desiredDepartureTime is required');
    } else if (!isValidISO8601(vessel.desiredDepartureTime)) {
      vesselErrors.push('desiredDepartureTime must be in ISO 8601 format');
    }
    
    if (vessel.operationDurationHours === undefined || vessel.operationDurationHours === null) {
      vesselErrors.push('operationDurationHours is required');
    } else if (typeof vessel.operationDurationHours !== 'number') {
      vesselErrors.push('operationDurationHours must be a number');
    } else if (vessel.operationDurationHours < 1 || vessel.operationDurationHours > 72) {
      vesselErrors.push('operationDurationHours must be between 1 and 72');
    }
    
    if (vesselErrors.length > 0) {
      return res.status(400).json({
        success: false,
        error: `Invalid vessel at index ${i}`,
        vessel: vessel.vesselId || `vessel[${i}]`,
        messages: vesselErrors
      });
    }
  }
  
  next();
}

/**
 * Validates ISO 8601 datetime format
 */
function isValidISO8601(dateString) {
  if (typeof dateString !== 'string') return false;
  
  const iso8601Regex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?$/;
  if (!iso8601Regex.test(dateString)) return false;
  
  const date = new Date(dateString);
  return !isNaN(date.getTime());
}

module.exports = {
  validateSchedulingRequest
};
