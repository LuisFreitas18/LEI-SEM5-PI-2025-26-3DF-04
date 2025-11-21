const express = require('express');
const router = express.Router();
const prologExecutor = require('../services/prologExecutor');
const { validateSchedulingRequest } = require('../middleware/validator');

/**
 * POST /api/scheduling/optimal
 * Compute optimal schedule using constraint logic programming
 */
router.post('/optimal', validateSchedulingRequest, async (req, res, next) => {
  try {
    const { date, vessels } = req.body;
    const result = await prologExecutor.computeOptimalSchedule(date, vessels);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/scheduling/heuristic/:name
 * Compute heuristic schedule (with optional heuristic name parameter)
 * If no name provided, defaults to 'eat'
 */
router.post('/heuristic/:name?', validateSchedulingRequest, async (req, res, next) => {
  try {
    const { date, vessels } = req.body;
    const heuristicName = req.params.name || 'eat'; // Default to 'eat' if not specified
    const result = await prologExecutor.computeHeuristicSchedule(date, vessels, heuristicName);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/scheduling/multi-crane
 * Compute multi-crane schedule with fallback
 */
router.post('/multi-crane', validateSchedulingRequest, async (req, res, next) => {
  try {
    const { date, vessels } = req.body;
    const result = await prologExecutor.computeMultiCraneSchedule(date, vessels);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/scheduling/compare
 * Compare all three algorithms
 */
router.post('/compare', validateSchedulingRequest, async (req, res, next) => {
  try {
    const { date, vessels } = req.body;
    
    const startTime = Date.now();
    
    // Run all algorithms in parallel
    const [optimal, heuristic, multiCrane] = await Promise.allSettled([
      prologExecutor.computeOptimalSchedule(date, vessels),
      prologExecutor.computeHeuristicSchedule(date, vessels),
      prologExecutor.computeMultiCraneSchedule(date, vessels)
    ]);
    
    const totalTime = Date.now() - startTime;
    
    res.json({
      success: true,
      comparison: {
        optimal: optimal.status === 'fulfilled' ? optimal.value : { error: optimal.reason.message },
        heuristic: heuristic.status === 'fulfilled' ? heuristic.value : { error: heuristic.reason.message },
        multiCrane: multiCrane.status === 'fulfilled' ? multiCrane.value : { error: multiCrane.reason.message }
      },
      totalComputationTimeMs: totalTime
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/scheduling/compare
 * Compare all 6 heuristic algorithms
 */
router.post('/compare', validateSchedulingRequest, async (req, res, next) => {
  try {
    const { date, vessels } = req.body;
    const startTime = Date.now();
    
    const heuristics = ['eat', 'spt', 'lpt', 'fcf', 'minslack', 'edd'];
    
    // Run all heuristics in parallel
    const results = await Promise.allSettled(
      heuristics.map(name => 
        prologExecutor.computeHeuristicSchedule(date, vessels, name)
      )
    );
    
    const comparison = {};
    results.forEach((result, index) => {
      const name = heuristics[index];
      comparison[name] = result.status === 'fulfilled' 
        ? result.value 
        : { success: false, error: result.reason.message };
    });
    
    const totalTime = Date.now() - startTime;
    
    res.json({
      success: true,
      comparison,
      totalComputationTimeMs: totalTime
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/scheduling/info
 * Get information about available algorithms
 */
router.get('/info', (req, res) => {
  res.json({
    success: true,
    algorithms: [
      {
        name: 'optimal',
        endpoint: '/api/scheduling/optimal',
        description: 'Constraint Logic Programming - finds globally optimal solution',
        complexity: 'Exponential - O(n!)',
        recommendedFor: 'Small datasets (< 10 vessels), when optimality is critical'
      },
      {
        name: 'heuristic',
        endpoint: '/api/scheduling/heuristic',
        description: 'First-Come-First-Served greedy algorithm',
        complexity: 'Linear - O(n log n)',
        recommendedFor: 'Large datasets (> 20 vessels), when speed is important'
      },
      {
        name: 'multi-crane',
        endpoint: '/api/scheduling/multi-crane',
        description: 'Multi-crane optimization with fallback to single crane',
        complexity: 'Exponential with fallback',
        recommendedFor: 'Medium datasets (10-30 vessels), when multiple cranes available'
      }
    ],
    limits: {
      maxVessels: require('../../config/server.config').limits.maxVessels,
      timeoutMs: require('../../config/server.config').prolog.timeoutMs
    }
  });
});

module.exports = router;
