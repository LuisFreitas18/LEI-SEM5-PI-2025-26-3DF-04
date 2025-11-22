/**
 * Scheduling Page
 * US 3.4.1 - Frontend for Vessel Scheduling
 * Allows users to schedule vessels using optimal algorithm or heuristics
 */

import { useState, useEffect } from 'react';
import { schedulingService } from '@/services';
import {
  VesselSchedulingDto,
  SchedulingResult,
  HeuristicsComparisonResult,
  HeuristicName,
  HEURISTIC_INFO,
  MultiCraneResult
} from '@/types/scheduling.types';
import './SchedulingPage.css';

const SchedulingPage = () => {
  const [vessels, setVessels] = useState<VesselSchedulingDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Algorithm selection
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<'optimal' | 'heuristic' | 'compare' | 'multi-crane'>('heuristic');
  const [selectedHeuristic, setSelectedHeuristic] = useState<HeuristicName>('eat');
  
  // Base date/time from vessel ETA for real date display
  const [baseDateTime, setBaseDateTime] = useState<Date | null>(null);
  
  // Selected date for filtering vessels (empty string = show all)
  const [selectedDate, setSelectedDate] = useState<string>('');
  
  // Results
  const [schedulingResult, setSchedulingResult] = useState<SchedulingResult | null>(null);
  const [comparisonResult, setComparisonResult] = useState<HeuristicsComparisonResult | null>(null);
  const [multiCraneResult, setMultiCraneResult] = useState<MultiCraneResult | null>(null);
  
  // Form for adding vessels
  const [showVesselForm, setShowVesselForm] = useState(false);
  const [vesselForm, setVesselForm] = useState<VesselSchedulingDto>({
    vesselRef: '',
    arrivalTime: 0,
    departureTime: 0,
    unloadingTime: 0,
    loadingTime: 0
  });

  useEffect(() => {
    // Auto-clear messages after 5 seconds
    if (successMessage || error) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
        setError(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, error]);

  const loadSampleData = async () => {
    try {
      setLoading(true);
      const data = await schedulingService.getSampleData();
      
      // For sample data, use 23 Nov 2025 0h as base (matching the sample data design)
      const sampleBaseDate = new Date(2025, 10, 23, 0, 0, 0); // Month is 0-indexed (10 = November)
      setBaseDateTime(sampleBaseDate);
      
      // Filter sample vessels by selected date (only if date is selected)
      let filteredVessels = data.vessels;
      if (selectedDate) {
        filteredVessels = data.vessels.filter(v => {
          // Calculate ETA from arrivalTime (hours from base date)
          const vesselETA = new Date(sampleBaseDate.getTime() + v.arrivalTime * 60 * 60 * 1000);
          return vesselETA.toISOString().split('T')[0] === selectedDate;
        });
      }
      
      setVessels(filteredVessels);
      const dateMsg = selectedDate 
        ? `for ${new Date(selectedDate).toLocaleDateString()}` 
        : '(all dates)';
      setSuccessMessage(`Loaded ${filteredVessels.length} sample vessels ${dateMsg}`);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load sample data');
    } finally {
      setLoading(false);
    }
  };

  const loadPendingVessels = async () => {
    try {
      setLoading(true);
      const data = await schedulingService.getPendingVessels();
      
      // Filter vessels by selected date (only if date is selected)
      let filteredVessels = data.vessels;
      if (selectedDate) {
        filteredVessels = data.vessels.filter(v => {
          const eta = v.ETA || v.eta;
          if (!eta) return false;
          const vesselDate = new Date(eta);
          return vesselDate.toISOString().split('T')[0] === selectedDate;
        });
      }
      
      setVessels(filteredVessels);
      
      // Use earliest ETA as base date for calculations (find minimum across all vessels)
      // Accept both PascalCase (from .NET) and camelCase
      if (filteredVessels.length > 0) {
        const allETAs = filteredVessels
          .map(v => v.ETA || v.eta)
          .filter(eta => eta != null)
          .map(eta => new Date(eta));
        
        if (allETAs.length > 0) {
          const earliestETA = new Date(Math.min(...allETAs.map(d => d.getTime())));
          setBaseDateTime(earliestETA);
        } else {
          setBaseDateTime(new Date());
        }
      } else {
        setBaseDateTime(new Date());
      }
      
      const dateMsg = selectedDate 
        ? `for ${new Date(selectedDate).toLocaleDateString()}` 
        : '(all dates)';
      setSuccessMessage(`Loaded ${filteredVessels.length} vessels ${dateMsg} from database`);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load pending vessels from database');
    } finally {
      setLoading(false);
    }
  };

  const addVessel = () => {
    if (!vesselForm.vesselRef.trim()) {
      setError('Vessel reference is required');
      return;
    }
    if (vesselForm.arrivalTime >= vesselForm.departureTime) {
      setError('Departure time must be after arrival time');
      return;
    }
    
    setVessels([...vessels, { ...vesselForm }]);
    setVesselForm({
      vesselRef: '',
      arrivalTime: 0,
      departureTime: 0,
      unloadingTime: 0,
      loadingTime: 0
    });
    setShowVesselForm(false);
    setSuccessMessage('Vessel added successfully');
  };

  const removeVessel = (index: number) => {
    setVessels(vessels.filter((_, i) => i !== index));
    setSuccessMessage('Vessel removed');
  };

  const clearVessels = () => {
    setVessels([]);
    setSchedulingResult(null);
    setComparisonResult(null);
    setSuccessMessage('All vessels cleared');
  };

  // Helper function to format hours as actual date/time based on vessel ETA
  const formatDateTime = (hours: number): string => {
    if (!baseDateTime) {
      // Fallback to hours display if no base date
      return `${hours}h`;
    }
    const resultDate = new Date(baseDateTime.getTime() + hours * 60 * 60 * 1000);
    const day = resultDate.getDate();
    const month = resultDate.toLocaleString('en', { month: 'short' });
    const hour = resultDate.getHours();
    return `${day} ${month} - ${hour}h`;
  };

  const runScheduling = async () => {
    if (vessels.length === 0) {
      setError('Please add vessels before running scheduling');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSchedulingResult(null);
      setComparisonResult(null);
      setMultiCraneResult(null);

      if (selectedAlgorithm === 'optimal') {
        if (vessels.length > 10) {
          setError('Optimal algorithm is limited to 10 vessels. Please use heuristics for larger datasets.');
          return;
        }
        const result = await schedulingService.runOptimalScheduling(vessels);
        setSchedulingResult(result);
        setSuccessMessage(`Optimal schedule computed in ${result.computationTime.toFixed(3)}s`);
      } else if (selectedAlgorithm === 'heuristic') {
        const result = await schedulingService.runHeuristicScheduling(vessels, selectedHeuristic);
        setSchedulingResult(result);
        setSuccessMessage(`${selectedHeuristic.toUpperCase()} heuristic completed in ${result.computationTime.toFixed(3)}s`);
      } else if (selectedAlgorithm === 'compare') {
        const result = await schedulingService.compareAllHeuristics(vessels);
        setComparisonResult(result);
        setSuccessMessage(`Compared all heuristics - Best: ${result.bestHeuristic} (${result.bestDelay} hours delay)`);
      } else if (selectedAlgorithm === 'multi-crane') {
        const result = await schedulingService.runMultiCraneScheduling(vessels);
        setMultiCraneResult(result);
        if (result.multiCraneUsed) {
          setSuccessMessage(`Multi-crane: Delay reduced from ${result.metrics.singleCraneDelay}h to ${result.metrics.multiCraneDelay}h (${result.metrics.efficiencyGain.toFixed(1)}% improvement)`);
        } else {
          setSuccessMessage(`Single-crane schedule is optimal - no delays, multi-crane not needed`);
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to run scheduling algorithm');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="scheduling-page">
      <div className="page-header">
        <h1>⌚ Vessel Scheduling</h1>
      </div>

      {/* Messages */}
      {error && (
        <div className="message error-message">
          <span>❌</span> {error}
        </div>
      )}
      {successMessage && (
        <div className="message success-message">
          <span>✅</span> {successMessage}
        </div>
      )}

      {/* Vessel Management Section */}
      <div className="section vessel-section">
        <div className="section-header">
          <h2>📋 Vessels ({vessels.length})</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            {/* Date Selector */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <label htmlFor="vessel-date" style={{ fontWeight: '600', color: '#2c3e50' }}>
                Select Date:
              </label>
              <input
                type="date"
                id="vessel-date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="date-input"
                style={{
                  padding: '0.5rem',
                  borderRadius: '6px',
                  border: '2px solid #3498db',
                  fontSize: '1rem',
                  fontWeight: '600'
                }}
              />
            </div>
            <button onClick={loadSampleData} disabled={loading} className="btn btn-secondary">
              📥 Load Sample Data
            </button>
            <button onClick={loadPendingVessels} disabled={loading} className="btn btn-secondary">
              🗄️ Load from Database
            </button>
            <button onClick={() => setShowVesselForm(!showVesselForm)} className="btn btn-primary">
              {showVesselForm ? '❌ Cancel' : '➕ Add Vessel'}
            </button>
            {vessels.length > 0 && (
              <button onClick={clearVessels} className="btn btn-danger">
                🗑️ Clear All
              </button>
            )}
          </div>
        </div>

        {/* Add Vessel Form */}
        {showVesselForm && (
          <div className="vessel-form">
            <h3>Add New Vessel</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Vessel Reference *</label>
                <input
                  type="text"
                  value={vesselForm.vesselRef}
                  onChange={(e) => setVesselForm({ ...vesselForm, vesselRef: e.target.value })}
                  placeholder="e.g., VA, VB"
                />
              </div>
              <div className="form-group">
                <label>Arrival Time (hours) *</label>
                <input
                  type="number"
                  value={vesselForm.arrivalTime}
                  onChange={(e) => setVesselForm({ ...vesselForm, arrivalTime: parseInt(e.target.value) || 0 })}
                  min="0"
                />
              </div>
              <div className="form-group">
                <label>Departure Time (hours) *</label>
                <input
                  type="number"
                  value={vesselForm.departureTime}
                  onChange={(e) => setVesselForm({ ...vesselForm, departureTime: parseInt(e.target.value) || 0 })}
                  min="0"
                />
              </div>
              <div className="form-group">
                <label>Unloading Time (hours)</label>
                <input
                  type="number"
                  value={vesselForm.unloadingTime}
                  onChange={(e) => setVesselForm({ ...vesselForm, unloadingTime: parseInt(e.target.value) || 0 })}
                  min="0"
                />
              </div>
              <div className="form-group">
                <label>Loading Time (hours)</label>
                <input
                  type="number"
                  value={vesselForm.loadingTime}
                  onChange={(e) => setVesselForm({ ...vesselForm, loadingTime: parseInt(e.target.value) || 0 })}
                  min="0"
                />
              </div>
            </div>
            <button onClick={addVessel} className="btn btn-primary">
              ✔️ Add Vessel
            </button>
          </div>
        )}

        {/* Vessels Table */}
        {vessels.length > 0 && (
          <div className="vessels-table-container">
            <table className="vessels-table">
              <thead>
                <tr>
                  <th>Vessel</th>
                  <th>Arrival</th>
                  <th>Departure</th>
                  <th>Unloading</th>
                  <th>Loading</th>
                  <th>Total Time</th>
                  <th>📦 Containers</th>
                  <th>🏗️ Cranes</th>
                  <th>🏭 Storage Area</th>
                  <th>👤 Staff</th>
                  <th>⚓ Dock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vessels.map((vessel, index) => (
                  <tr key={index}>
                    <td><strong>{vessel.vesselRef}</strong></td>
                    <td>{formatDateTime(vessel.arrivalTime)}</td>
                    <td>{formatDateTime(vessel.departureTime)}</td>
                    <td>{vessel.unloadingTime}h</td>
                    <td>{vessel.loadingTime}h</td>
                    <td>{vessel.unloadingTime + vessel.loadingTime}h</td>
                    <td>{vessel.totalContainers || (vessel.unloadingTime + vessel.loadingTime) || '-'}</td>
                    <td>{vessel.requiredCranes || '-'}</td>
                    <td>{vessel.storageArea || '-'}</td>
                    <td>{vessel.staffMember || '-'}</td>
                    <td>{vessel.dock || '-'}</td>
                    <td>
                      <button onClick={() => removeVessel(index)} className="btn btn-sm btn-danger">
                        ❌
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Algorithm Selection */}
      {vessels.length > 0 && (
        <div className="section algorithm-section">
          <h2>🧠 Select Algorithm</h2>
          
          <div className="algorithm-selector">
            <label className={`algorithm-option ${selectedAlgorithm === 'optimal' ? 'selected' : ''}`}>
              <input
                type="radio"
                value="optimal"
                checked={selectedAlgorithm === 'optimal'}
                onChange={(e) => setSelectedAlgorithm(e.target.value as any)}
              />
              <div className="option-content">
                <h3>⚡ Optimal Algorithm</h3>
                <p>Finds the absolute best schedule (O(n!))</p>
                <small>⚠️ Limited to 10 vessels</small>
              </div>
            </label>

            <label className={`algorithm-option ${selectedAlgorithm === 'heuristic' ? 'selected' : ''}`}>
              <input
                type="radio"
                value="heuristic"
                checked={selectedAlgorithm === 'heuristic'}
                onChange={(e) => setSelectedAlgorithm(e.target.value as any)}
              />
              <div className="option-content">
                <h3>🎯 Heuristic Algorithm</h3>
                <p>Fast approximation algorithm (O(n log n))</p>
                <small>✅ Works with any number of vessels</small>
              </div>
            </label>

            <label className={`algorithm-option ${selectedAlgorithm === 'compare' ? 'selected' : ''}`}>
              <input
                type="radio"
                value="compare"
                checked={selectedAlgorithm === 'compare'}
                onChange={(e) => setSelectedAlgorithm(e.target.value as any)}
              />
              <div className="option-content">
                <h3>📊 Compare All Heuristics</h3>
                <p>Compare all 6 heuristic algorithms</p>
                <small>📈 Best for analysis</small>
              </div>
            </label>

            <label className={`algorithm-option ${selectedAlgorithm === 'multi-crane' ? 'selected' : ''}`}>
              <input
                type="radio"
                value="multi-crane"
                checked={selectedAlgorithm === 'multi-crane'}
                onChange={(e) => setSelectedAlgorithm(e.target.value as any)}
              />
              <div className="option-content">
                <h3>🏗️ Multi-Crane Scheduling</h3>
                <p>Minimize delays using multiple cranes</p>
                <small>⚡ Auto-fallback from single-crane</small>
              </div>
            </label>
          </div>

          {/* Heuristic Selection */}
          {selectedAlgorithm === 'heuristic' && (
            <div className="heuristic-selector">
              <label htmlFor="heuristic-select">Choose Heuristic:</label>
              <select
                id="heuristic-select"
                value={selectedHeuristic}
                onChange={(e) => setSelectedHeuristic(e.target.value as HeuristicName)}
                className="form-select"
              >
                {(Object.keys(HEURISTIC_INFO) as HeuristicName[]).map((key) => (
                  <option key={key} value={key}>
                    {HEURISTIC_INFO[key].name}
                  </option>
                ))}
              </select>
              <p className="heuristic-description">
                {HEURISTIC_INFO[selectedHeuristic].description}
              </p>
            </div>
          )}

          <button
            onClick={runScheduling}
            disabled={loading || vessels.length === 0}
            className="btn btn-success btn-lg"
          >
            {loading ? '⏳ Computing...' : '🚀 Run Scheduling'}
          </button>
        </div>
      )}

      {/* Single Result Display */}
      {schedulingResult && !comparisonResult && !multiCraneResult && (
        <div className="section results-section">
          <h2>📈 Scheduling Result</h2>
          
          <div className="result-summary">
            <div className="summary-card">
              <h3>Algorithm</h3>
              <p>{schedulingResult.algorithm}</p>
            </div>
            <div className="summary-card highlight">
              <h3>Total Delay</h3>
              <p className="delay-value">{schedulingResult.totalDelay} hours</p>
            </div>
            <div className="summary-card">
              <h3>Computation Time</h3>
              <p>{schedulingResult.computationTime.toFixed(3)}s</p>
            </div>
            <div className="summary-card">
              <h3>Vessels Scheduled</h3>
              <p>{schedulingResult.schedule.length}</p>
            </div>
          </div>

          {/* Warnings Display */}
          {schedulingResult.warnings && schedulingResult.warnings.length > 0 && (
            <div className="warnings-section" style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#fff3cd', border: '1px solid #ffc107', borderRadius: '8px' }}>
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#856404' }}>⚠️ Warnings</h3>
              <ul style={{ margin: 0, paddingLeft: '1.5rem' }}>
                {schedulingResult.warnings.map((warning, index) => (
                  <li key={index} style={{ color: '#856404', marginBottom: '0.25rem' }}>{warning}</li>
                ))}
              </ul>
            </div>
          )}

          <h3>📅 Schedule Details</h3>
          <div className="schedule-table-container">
            <table className="schedule-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Vessel</th>
                  <th>Start Unloading</th>
                  <th>End Loading</th>
                  <th>Duration</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {schedulingResult.schedule.map((triplet, index) => {
                  const duration = triplet.endLoadingTime - triplet.startUnloadingTime + 1;
                  const vessel = vessels.find(v => v.vesselRef === triplet.vesselRef);
                  const expectedEnd = vessel ? vessel.departureTime : triplet.endLoadingTime;
                  const isDelayed = triplet.endLoadingTime > expectedEnd;
                  
                  return (
                    <tr key={index}>
                      <td><strong>#{index + 1}</strong></td>
                      <td><strong>{triplet.vesselRef}</strong></td>
                      <td>{formatDateTime(triplet.startUnloadingTime)}</td>
                      <td>{formatDateTime(triplet.endLoadingTime)}</td>
                      <td>{duration}h</td>
                      <td>
                        {isDelayed ? (
                          <span className="status-delayed">⚠️ Delayed</span>
                        ) : (
                          <span className="status-ontime">✅ On Time</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Comparison Results */}
      {comparisonResult && (
        <div className="section results-section">
          <h2>📊 Heuristics Comparison</h2>
          
          <div className="comparison-summary">
            <div className="summary-card highlight">
              <h3>🏆 Best Heuristic</h3>
              <p>{comparisonResult.bestHeuristic}</p>
            </div>
            <div className="summary-card">
              <h3>Best Delay</h3>
              <p className="delay-value">{comparisonResult.bestDelay} hours</p>
            </div>
            <div className="summary-card">
              <h3>Algorithms Tested</h3>
              <p>{comparisonResult.results.length}</p>
            </div>
          </div>

          <h3>🎯 Results by Heuristic</h3>
          <div className="comparison-table-container">
            <table className="comparison-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Heuristic</th>
                  <th>Delay (hours)</th>
                  <th>Time (seconds)</th>
                  <th>Quality</th>
                </tr>
              </thead>
              <tbody>
                {comparisonResult.results
                  .sort((a, b) => a.delay - b.delay)
                  .map((result, index) => (
                    <tr key={result.name} className={index === 0 ? 'best-result' : ''}>
                      <td>
                        {index === 0 && '🥇'}
                        {index === 1 && '🥈'}
                        {index === 2 && '🥉'}
                        {index > 2 && `#${index + 1}`}
                      </td>
                      <td><strong>{result.name}</strong></td>
                      <td>{result.delay}</td>
                      <td>{result.time.toFixed(4)}</td>
                      <td>
                        <div className="quality-bar">
                          <div
                            className="quality-fill"
                            style={{
                              width: `${100 - (result.delay / Math.max(...comparisonResult.results.map(r => r.delay)) * 100)}%`
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Multi-Crane Results */}
      {multiCraneResult && (
        <div className="section results-section">
          <h2>🏗️ Multi-Crane Scheduling Result</h2>
          
          {/* Comparison Summary */}
          <div className="comparison-summary">
            <div className="summary-card">
              <h3>🔧 Strategy</h3>
              <p>{multiCraneResult.multiCraneUsed ? 'Multi-Crane' : 'Single-Crane'}</p>
            </div>
            <div className="summary-card highlight">
              <h3>💰 Delay Reduction</h3>
              <p className="delay-value">{multiCraneResult.metrics.delayReduction}h</p>
            </div>
            <div className="summary-card">
              <h3>📈 Efficiency Gain</h3>
              <p>{multiCraneResult.metrics.efficiencyGain.toFixed(1)}%</p>
            </div>
            <div className="summary-card">
              <h3>⏱️ Total Crane-Hours</h3>
              <p>{multiCraneResult.metrics.totalCraneHours}h</p>
            </div>
          </div>

          {/* Warnings Display for Single-Crane */}
          {multiCraneResult.singleCraneResult.warnings && multiCraneResult.singleCraneResult.warnings.length > 0 && (
            <div className="warnings-section" style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#fff3cd', border: '1px solid #ffc107', borderRadius: '8px' }}>
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#856404' }}>⚠️ Feasibility Warnings</h3>
              <ul style={{ margin: 0, paddingLeft: '1.5rem' }}>
                {multiCraneResult.singleCraneResult.warnings.map((warning, index) => (
                  <li key={index} style={{ color: '#856404', marginBottom: '0.25rem' }}>{warning}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Comparison Table */}
          <h3>📊 Single vs Multi-Crane Comparison</h3>
          <div className="comparison-table-container">
            <table className="comparison-table">
              <thead>
                <tr>
                  <th>Strategy</th>
                  <th>Total Delay</th>
                  <th>Computation Time</th>
                  <th>Vessels</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>🔧 Single-Crane</strong></td>
                  <td>{multiCraneResult.singleCraneResult.totalDelay}h</td>
                  <td>{multiCraneResult.singleCraneResult.computationTime.toFixed(3)}s</td>
                  <td>{multiCraneResult.singleCraneResult.schedule.length}</td>
                  <td>
                    {multiCraneResult.singleCraneResult.totalDelay === 0 ? (
                      <span className="status-ontime">✅ Optimal</span>
                    ) : (
                      <span className="status-delayed">⚠️ Has Delays</span>
                    )}
                  </td>
                </tr>
                {multiCraneResult.multiCraneUsed && multiCraneResult.multiCraneSchedule && (
                  <tr className="best-result">
                    <td><strong>🏗️ Multi-Crane</strong></td>
                    <td>{multiCraneResult.multiCraneSchedule.totalDelay}h</td>
                    <td>{multiCraneResult.multiCraneSchedule.computationTime.toFixed(3)}s</td>
                    <td>{multiCraneResult.multiCraneSchedule.schedule.length}</td>
                    <td>
                      {multiCraneResult.multiCraneSchedule.totalDelay === 0 ? (
                        <span className="status-ontime">✅ No Delays</span>
                      ) : (
                        <span className="status-delayed">⚠️ Reduced Delays</span>
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Crane Allocations */}
          {multiCraneResult.multiCraneUsed && multiCraneResult.craneAllocations.length > 0 && (
            <>
              <h3>🏗️ Crane Allocation Details</h3>
              <div className="schedule-table-container">
                <table className="schedule-table">
                  <thead>
                    <tr>
                      <th>Vessel</th>
                      <th>Start Time</th>
                      <th>End Time</th>
                      <th>Cranes Used</th>
                      <th>Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {multiCraneResult.craneAllocations.map((allocation, index) => (
                      <tr key={index} className={allocation.numberOfCranes > 1 ? 'best-result' : ''}>
                        <td><strong>{allocation.vesselRef}</strong></td>
                        <td>{formatDateTime(allocation.startTime)}</td>
                        <td>{formatDateTime(allocation.endTime)}</td>
                        <td>
                          <strong style={{ color: allocation.numberOfCranes > 1 ? '#28a745' : '#6c757d' }}>
                            {allocation.numberOfCranes} crane{allocation.numberOfCranes > 1 ? 's' : ''}
                          </strong>
                        </td>
                        <td>{allocation.endTime - allocation.startTime + 1}h</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {multiCraneResult.metrics.multiCranePeriods > 0 && (
                <p style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: '#6c757d' }}>
                  💡 Rows highlighted in green indicate periods with multiple cranes ({multiCraneResult.metrics.multiCranePeriods} vessel{multiCraneResult.metrics.multiCranePeriods > 1 ? 's' : ''})
                </p>
              )}
            </>
          )}

          {/* Best Schedule Display */}
          {multiCraneResult.multiCraneUsed && multiCraneResult.multiCraneSchedule && (
            <>
              <h3>📅 Optimized Multi-Crane Schedule</h3>
              <div className="schedule-table-container">
                <table className="schedule-table">
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Vessel</th>
                      <th>Start Unloading</th>
                      <th>End Loading</th>
                      <th>Duration</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {multiCraneResult.multiCraneSchedule.schedule.map((triplet, index) => {
                      const duration = triplet.endLoadingTime - triplet.startUnloadingTime + 1;
                      const vessel = vessels.find(v => v.vesselRef === triplet.vesselRef);
                      const expectedEnd = vessel ? vessel.departureTime : triplet.endLoadingTime;
                      const isDelayed = triplet.endLoadingTime > expectedEnd;
                      
                      return (
                        <tr key={index}>
                          <td><strong>#{index + 1}</strong></td>
                          <td><strong>{triplet.vesselRef}</strong></td>
                          <td>{formatDateTime(triplet.startUnloadingTime)}</td>
                          <td>{formatDateTime(triplet.endLoadingTime)}</td>
                          <td>{duration}h</td>
                          <td>
                            {isDelayed ? (
                              <span className="status-delayed">⚠️ Delayed</span>
                            ) : (
                              <span className="status-ontime">✅ On Time</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default SchedulingPage;
