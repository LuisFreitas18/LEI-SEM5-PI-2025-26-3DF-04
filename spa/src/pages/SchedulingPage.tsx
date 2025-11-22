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
  HEURISTIC_INFO
} from '@/types/scheduling.types';
import './SchedulingPage.css';

const SchedulingPage = () => {
  const [vessels, setVessels] = useState<VesselSchedulingDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Algorithm selection
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<'optimal' | 'heuristic' | 'compare'>('heuristic');
  const [selectedHeuristic, setSelectedHeuristic] = useState<HeuristicName>('eat');
  
  // Base date/time from vessel ETA for real date display
  const [baseDateTime, setBaseDateTime] = useState<Date | null>(null);
  
  // Results
  const [schedulingResult, setSchedulingResult] = useState<SchedulingResult | null>(null);
  const [comparisonResult, setComparisonResult] = useState<HeuristicsComparisonResult | null>(null);
  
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
      setVessels(data.vessels);
      // For sample data, use current date as base
      setBaseDateTime(new Date());
      setSuccessMessage(`Loaded ${data.vessels.length} sample vessels`);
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
      setVessels(data.vessels);
      // Use earliest ETA as base date for calculations
      // Accept both PascalCase (from .NET) and camelCase
      if (data.vessels.length > 0) {
        const firstETA = data.vessels[0].ETA || data.vessels[0].eta;
        if (firstETA) {
          setBaseDateTime(new Date(firstETA));
        } else {
          setBaseDateTime(new Date());
        }
      } else {
        setBaseDateTime(new Date());
      }
      setSuccessMessage(`Loaded ${data.vessels.length} pending vessels from database`);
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
        <p>Optimize vessel unloading/loading operations using algorithms</p>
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
      {schedulingResult && !comparisonResult && (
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
    </div>
  );
};

export default SchedulingPage;
