/**
 * Scheduling Page
 * US 3.4.1 - Frontend for Vessel Scheduling
 * Allows users to schedule vessels using optimal algorithm or heuristics
 */

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation();
  const [vessels, setVessels] = useState<VesselSchedulingDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Algorithm selection
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<'optimal' | 'heuristic' | 'compare' | 'multi-crane' | 'genetic' | 'auto-select'>('auto-select');
  const [selectedHeuristic, setSelectedHeuristic] = useState<HeuristicName>('eat');
  
  // Multi-crane support (US 4.3.1)
  const [multiCrane, setMultiCrane] = useState(false);
  
  // Auto-Select parameters (US 4.3.2)
  const [autoSelectMaxTime, setAutoSelectMaxTime] = useState(30);
  
  // Genetic Algorithm parameters (US 4.3.1)
  const [gaParameters, setGaParameters] = useState({
    populationSize: 50,
    generations: 100,
    mutationRate: 0.1,
    maxTime: 30
  });
  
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

      if (selectedAlgorithm === 'auto-select') {
        // US 4.3.2 - Automatic Algorithm Selection
        const result = await schedulingService.runAutoSelectScheduling(vessels, autoSelectMaxTime, multiCrane);
        setSchedulingResult(result);
        const craneMode = multiCrane ? 'Multi-Crane' : 'Single-Crane';
        setSuccessMessage(
          `Auto-Select (${craneMode}): Selected ${result.selectedAlgorithm} | ` +
          `Delay=${result.totalDelay}h | Time=${result.computationTime.toFixed(2)}s | ` +
          `Reason: ${result.selectionReason}`
        );
      } else if (selectedAlgorithm === 'optimal') {
        if (vessels.length > 10) {
          setError('Optimal algorithm is limited to 10 vessels. Please use heuristics for larger datasets.');
          return;
        }
        const result = await schedulingService.runOptimalScheduling(vessels, multiCrane);
        setSchedulingResult(result);
        const craneMode = multiCrane ? 'Multi-Crane' : 'Single-Crane';
        setSuccessMessage(`Optimal (${craneMode}) schedule computed in ${result.computationTime.toFixed(3)}s`);
      } else if (selectedAlgorithm === 'heuristic') {
        const result = await schedulingService.runHeuristicScheduling(vessels, selectedHeuristic, multiCrane);
        console.log('Heuristic Result:', result);
        console.log('Multi-Crane:', multiCrane);
        console.log('Schedule has craneId:', result.schedule.some((s: any) => s.craneId));
        setSchedulingResult(result);
        const craneMode = multiCrane ? 'Multi-Crane' : 'Single-Crane';
        setSuccessMessage(`${selectedHeuristic.toUpperCase()} (${craneMode}) heuristic completed in ${result.computationTime.toFixed(3)}s`);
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
      } else if (selectedAlgorithm === 'genetic') {
        // US 4.3.1 - Genetic Algorithm
        const result = await schedulingService.runGeneticAlgorithmScheduling(vessels, gaParameters, multiCrane);
        setSchedulingResult(result);
        const craneMode = multiCrane ? 'Multi-Crane' : 'Single-Crane';
        setSuccessMessage(
          `Genetic Algorithm (${craneMode}): Delay=${result.totalDelay}h | Time=${result.computationTime.toFixed(2)}s | ` +
          `Pop=${result.parameters.populationSize} | Gens=${result.parameters.generations}`
        );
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
        <h1>⌚ {t('scheduling.title')}</h1>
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
          <h2>📋 {t('scheduling.vesselsCount', { count: vessels.length })}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            {/* Date Selector */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <label htmlFor="vessel-date" style={{ fontWeight: '600', color: '#2c3e50' }}>
                {t('scheduling.selectDate')}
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
              📥 {t('scheduling.loadSample')}
            </button>
            <button onClick={loadPendingVessels} disabled={loading} className="btn btn-secondary">
              🗄️ {t('scheduling.loadDatabase')}
            </button>
            <button onClick={() => setShowVesselForm(!showVesselForm)} className="btn btn-primary">
              {showVesselForm ? `❌ ${t('scheduling.cancel')}` : `➕ ${t('scheduling.addVessel')}`}
            </button>
            {vessels.length > 0 && (
              <button onClick={clearVessels} className="btn btn-danger">
                🗑️ {t('scheduling.clearAll')}
              </button>
            )}
          </div>
        </div>

        {/* Add Vessel Form */}
        {showVesselForm && (
          <div className="vessel-form">
            <h3>{t('scheduling.addNewVessel')}</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>{t('scheduling.vesselRefRequired')}</label>
                <input
                  type="text"
                  value={vesselForm.vesselRef}
                  onChange={(e) => setVesselForm({ ...vesselForm, vesselRef: e.target.value })}
                  placeholder={t('scheduling.vesselRefPlaceholder')}
                />
              </div>
              <div className="form-group">
                <label>{t('scheduling.arrivalTimeRequired')}</label>
                <input
                  type="number"
                  value={vesselForm.arrivalTime}
                  onChange={(e) => setVesselForm({ ...vesselForm, arrivalTime: parseInt(e.target.value) || 0 })}
                  min="0"
                />
              </div>
              <div className="form-group">
                <label>{t('scheduling.departureTimeRequired')}</label>
                <input
                  type="number"
                  value={vesselForm.departureTime}
                  onChange={(e) => setVesselForm({ ...vesselForm, departureTime: parseInt(e.target.value) || 0 })}
                  min="0"
                />
              </div>
              <div className="form-group">
                <label>{t('scheduling.unloadingTime')}</label>
                <input
                  type="number"
                  value={vesselForm.unloadingTime}
                  onChange={(e) => setVesselForm({ ...vesselForm, unloadingTime: parseInt(e.target.value) || 0 })}
                  min="0"
                />
              </div>
              <div className="form-group">
                <label>{t('scheduling.loadingTime')}</label>
                <input
                  type="number"
                  value={vesselForm.loadingTime}
                  onChange={(e) => setVesselForm({ ...vesselForm, loadingTime: parseInt(e.target.value) || 0 })}
                  min="0"
                />
              </div>
            </div>
            <button onClick={addVessel} className="btn btn-primary">
              ✔️ {t('scheduling.addVesselBtn')}
            </button>
          </div>
        )}

        {/* Vessels Table */}
        {vessels.length > 0 && (
          <div className="vessels-table-container">
            <table className="vessels-table">
              <thead>
                <tr>
                  <th>{t('scheduling.vessel')}</th>
                  <th>{t('scheduling.arrival')} (ETA)</th>
                  <th>{t('scheduling.departure')} (ETD)</th>
                  <th>{t('scheduling.unloading')}</th>
                  <th>{t('scheduling.loading')}</th>
                  <th>{t('scheduling.totalTime')}</th>
                  <th>📦 {t('scheduling.containers')}</th>
                  <th>🏭 {t('scheduling.cranesRequired')}</th>
                  <th>👤 {t('scheduling.staff')}</th>
                  <th>⚓ {t('scheduling.dock')}</th>
                  <th>{t('scheduling.actions')}</th>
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
          <h2>🧠 {t('scheduling.selectAlgorithm')}</h2>
          
          <div className="algorithm-selector">
            <label className={`algorithm-option ${selectedAlgorithm === 'auto-select' ? 'selected' : ''}`}>
              <input
                type="radio"
                value="auto-select"
                checked={selectedAlgorithm === 'auto-select'}
                onChange={(e) => setSelectedAlgorithm(e.target.value as any)}
              />
              <div className="option-content">
                <h3>🤖 Auto-Select (US 4.3.2)</h3>
                <p>Automatically chooses the best algorithm based on problem size</p>
                <small>✨ Default - Recommended for all cases</small>
              </div>
            </label>

            <label className={`algorithm-option ${selectedAlgorithm === 'optimal' ? 'selected' : ''}`}>
              <input
                type="radio"
                value="optimal"
                checked={selectedAlgorithm === 'optimal'}
                onChange={(e) => setSelectedAlgorithm(e.target.value as any)}
              />
              <div className="option-content">
                <h3>⚡ {t('scheduling.optimalAlgo')}</h3>
                <p>{t('scheduling.optimalDesc')}</p>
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
                <h3>🎯 {t('scheduling.heuristic')}</h3>
                <p>{t('scheduling.heuristicDesc')}</p>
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
                <h3>🏭 {t('scheduling.multiCraneAlgo')}</h3>
                <p>{t('scheduling.multiCraneDesc')}</p>
                <small>⚡ Auto-fallback from single-crane</small>
              </div>
            </label>

            <label className={`algorithm-option ${selectedAlgorithm === 'genetic' ? 'selected' : ''}`}>
              <input
                type="radio"
                value="genetic"
                checked={selectedAlgorithm === 'genetic'}
                onChange={(e) => setSelectedAlgorithm(e.target.value as any)}
              />
              <div className="option-content">
                <h3>🧬 Genetic Algorithm</h3>
                <p>Evolutionary approach for near-optimal schedules</p>
                <small>⚙️ Configurable parameters - US 4.3.1</small>
              </div>
            </label>
          </div>

          {/* Heuristic Selection */}
          {selectedAlgorithm === 'heuristic' && (
            <div className="heuristic-selector">
              <label htmlFor="heuristic-select">{t('scheduling.selectHeuristic')}:</label>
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

          {/* Auto-Select Configuration (US 4.3.2) */}
          {selectedAlgorithm === 'auto-select' && (
            <div className="auto-select-config">
              <h3>🤖 Auto-Select Configuration</h3>
              <div className="config-grid">
                <div className="param-group">
                  <label htmlFor="auto-max-time">Time Constraint (seconds):</label>
                  <input
                    id="auto-max-time"
                    type="number"
                    min="5"
                    max="300"
                    value={autoSelectMaxTime}
                    onChange={(e) => setAutoSelectMaxTime(parseInt(e.target.value))}
                    className="form-input"
                  />
                  <small>Maximum computation time allowed (5-300s)</small>
                </div>
                
                <div className="param-group">
                  <label htmlFor="auto-multi-crane">
                    <input
                      id="auto-multi-crane"
                      type="checkbox"
                      checked={multiCrane}
                      onChange={(e) => setMultiCrane(e.target.checked)}
                    />
                    {' '}Enable Multi-Crane Scheduling
                  </label>
                  <small>Use 2 cranes for parallel processing</small>
                </div>
              </div>
              <div className="selection-policy">
                <h4>📋 Selection Policy:</h4>
                <ul>
                  <li>≤6 vessels → <strong>Optimal</strong> algorithm</li>
                  <li>7-15 vessels (≥10s time) → <strong>Heuristic</strong></li>
                  <li>&gt;15 vessels or &lt;10s time → <strong>Genetic</strong> algorithm</li>
                </ul>
              </div>
            </div>
          )}

          {/* Optimal Algorithm - Multi-Crane Toggle */}
          {selectedAlgorithm === 'optimal' && (
            <div className="algorithm-config">
              <label>
                <input
                  type="checkbox"
                  checked={multiCrane}
                  onChange={(e) => setMultiCrane(e.target.checked)}
                />
                {' '}Enable Multi-Crane Scheduling
              </label>
              <small>Use 2 cranes for parallel processing (may reduce delays)</small>
            </div>
          )}

          {/* Heuristic Selection - Multi-Crane Toggle */}
          {selectedAlgorithm === 'heuristic' && (
            <div className="algorithm-config">
              <label>
                <input
                  type="checkbox"
                  checked={multiCrane}
                  onChange={(e) => setMultiCrane(e.target.checked)}
                />
                {' '}Enable Multi-Crane Scheduling
              </label>
              <small>Use 2 cranes for parallel processing</small>
            </div>
          )}

          {/* Genetic Algorithm Parameters (US 4.3.1) */}
          {selectedAlgorithm === 'genetic' && (
            <div className="ga-parameters">
              <h3>⚙️ Genetic Algorithm Parameters</h3>
              <div className="ga-params-grid">
                <div className="param-group">
                  <label htmlFor="ga-pop-size">Population Size:</label>
                  <input
                    id="ga-pop-size"
                    type="number"
                    min="10"
                    max="500"
                    value={gaParameters.populationSize}
                    onChange={(e) => setGaParameters({ ...gaParameters, populationSize: parseInt(e.target.value) })}
                    className="form-input"
                  />
                  <small>Number of individuals (10-500)</small>
                </div>
                
                <div className="param-group">
                  <label htmlFor="ga-generations">Generations:</label>
                  <input
                    id="ga-generations"
                    type="number"
                    min="10"
                    max="1000"
                    value={gaParameters.generations}
                    onChange={(e) => setGaParameters({ ...gaParameters, generations: parseInt(e.target.value) })}
                    className="form-input"
                  />
                  <small>Evolution iterations (10-1000)</small>
                </div>
                
                <div className="param-group">
                  <label htmlFor="ga-mutation-rate">Mutation Rate:</label>
                  <input
                    id="ga-mutation-rate"
                    type="number"
                    min="0.01"
                    max="0.5"
                    step="0.01"
                    value={gaParameters.mutationRate}
                    onChange={(e) => setGaParameters({ ...gaParameters, mutationRate: parseFloat(e.target.value) })}
                    className="form-input"
                  />
                  <small>Probability (0.01-0.5)</small>
                </div>
                
                <div className="param-group">
                  <label htmlFor="ga-max-time">Max Time (seconds):</label>
                  <input
                    id="ga-max-time"
                    type="number"
                    min="5"
                    max="300"
                    value={gaParameters.maxTime}
                    onChange={(e) => setGaParameters({ ...gaParameters, maxTime: parseInt(e.target.value) })}
                    className="form-input"
                  />
                  <small>Timeout limit (5-300s)</small>
                </div>
              </div>
              
              <div className="ga-presets">
                <button 
                  onClick={() => setGaParameters({ populationSize: 30, generations: 50, mutationRate: 0.1, maxTime: 15 })}
                  className="preset-btn"
                >
                  ⚡ Fast (30/50)
                </button>
                <button 
                  onClick={() => setGaParameters({ populationSize: 50, generations: 100, mutationRate: 0.1, maxTime: 30 })}
                  className="preset-btn"
                >
                  ⚖️ Balanced (50/100)
                </button>
                <button 
                  onClick={() => setGaParameters({ populationSize: 50, generations: 80, mutationRate: 0.15, maxTime: 60 })}
                  className="preset-btn"
                >
                  🎯 Quality (50/80)
                </button>
              </div>
              
              <div className="ga-multi-crane">
                <label>
                  <input
                    type="checkbox"
                    checked={multiCrane}
                    onChange={(e) => setMultiCrane(e.target.checked)}
                  />
                  {' '}Enable Multi-Crane Scheduling
                </label>
                <small>Use 2 cranes for parallel processing in GA fitness evaluation</small>
              </div>
            </div>
          )}

          <button
            onClick={runScheduling}
            disabled={loading || vessels.length === 0}
            className="btn btn-success btn-lg"
          >
            {loading ? `⏳ ${t('common.loading')}` : `🚀 ${t('scheduling.runScheduling')}`}
          </button>
        </div>
      )}

      {/* Single Result Display */}
      {schedulingResult && !comparisonResult && !multiCraneResult && (
        <div className="section results-section">
          <h2>📈 {t('scheduling.schedulingResult')}</h2>
          
          <div className="result-summary">
            <div className="summary-card">
              <h3>{t('scheduling.algorithm')}</h3>
              <p>{schedulingResult.algorithm}</p>
            </div>
            <div className="summary-card highlight">
              <h3>{t('scheduling.totalDelay')}</h3>
              <p className="delay-value">{schedulingResult.totalDelay} {t('scheduling.hours')}</p>
            </div>
            <div className="summary-card">
              <h3>{t('scheduling.computationTime')}</h3>
              <p>{schedulingResult.computationTime.toFixed(3)}s</p>
            </div>
            <div className="summary-card">
              <h3>{t('scheduling.vesselsScheduled')}</h3>
              <p>{schedulingResult.schedule.length}</p>
            </div>
          </div>

          {/* Schedule Details */}
          <div className="schedule-table-container">
            <table className="schedule-table">
              <thead>
                <tr>
                  <th>{t('scheduling.order')}</th>
                  <th>{t('scheduling.vessel')}</th>
                  <th>{t('scheduling.startUnloading')}</th>
                  <th>{t('scheduling.endLoading')}</th>
                  <th>{t('scheduling.duration')}</th>
                  {schedulingResult.schedule.some(s => s.craneId) && <th>🏗️ Crane</th>}
                  <th>{t('scheduling.status')}</th>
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
                      {schedulingResult.schedule.some(s => s.craneId) && <td><strong>#{triplet.craneId || 1}</strong></td>}
                      <td>
                        {isDelayed ? (
                          <span className="status-delayed">⚠️ {t('scheduling.delayed')}</span>
                        ) : (
                          <span className="status-ontime">✅ {t('scheduling.onTime')}</span>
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
          <h2>📊 {t('scheduling.heuristicsComparison')}</h2>
          
          <div className="comparison-summary">
            <div className="summary-card highlight">
              <h3>🏆 {t('scheduling.bestHeuristic')}</h3>
              <p>{comparisonResult.bestHeuristic}</p>
            </div>
            <div className="summary-card">
              <h3>{t('scheduling.bestDelay')}</h3>
              <p className="delay-value">{comparisonResult.bestDelay} {t('scheduling.hours')}</p>
            </div>
            <div className="summary-card">
              <h3>{t('scheduling.algorithmsTested')}</h3>
              <p>{comparisonResult.results.length}</p>
            </div>
          </div>

          <h3>🎯 {t('scheduling.resultsByHeuristic')}</h3>
          <div className="comparison-table-container">
            <table className="comparison-table">
              <thead>
                <tr>
                  <th>{t('scheduling.rank')}</th>
                  <th>{t('scheduling.heuristicName')}</th>
                  <th>{t('scheduling.delayHours')}</th>
                  <th>{t('scheduling.timeSeconds')}</th>
                  <th>{t('scheduling.quality')}</th>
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

          {/* Comparison Table */}
          <h3>📊 Single vs Multi-Crane Comparison</h3>
          <div className="comparison-table-container">
            <table className="comparison-table">
              <thead>
                <tr>
                  <th>{t('scheduling.strategy')}</th>
                  <th>{t('scheduling.totalDelay')}</th>
                  <th>{t('scheduling.computationTime')}</th>
                  <th>{t('scheduling.vessels')}</th>
                  <th>{t('scheduling.status')}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>🔧 {t('scheduling.singleCrane')}</strong></td>
                  <td>{multiCraneResult.singleCraneResult.totalDelay}h</td>
                  <td>{multiCraneResult.singleCraneResult.computationTime.toFixed(3)}s</td>
                  <td>{multiCraneResult.singleCraneResult.schedule.length}</td>
                  <td>
                    {multiCraneResult.singleCraneResult.totalDelay === 0 ? (
                      <span className="status-ontime">✅ {t('scheduling.optimal')}</span>
                    ) : (
                      <span className="status-delayed">⚠️ {t('scheduling.hasDelays')}</span>
                    )}
                  </td>
                </tr>
                {multiCraneResult.multiCraneUsed && multiCraneResult.multiCraneSchedule && (
                  <tr className="best-result">
                    <td><strong>🏭️ {t('scheduling.multiCrane')}</strong></td>
                    <td>{multiCraneResult.multiCraneSchedule.totalDelay}h</td>
                    <td>{multiCraneResult.multiCraneSchedule.computationTime.toFixed(3)}s</td>
                    <td>{multiCraneResult.multiCraneSchedule.schedule.length}</td>
                    <td>
                      {multiCraneResult.multiCraneSchedule.totalDelay === 0 ? (
                        <span className="status-ontime">✅ {t('scheduling.noDelays')}</span>
                      ) : (
                        <span className="status-delayed">⚠️ {t('scheduling.reducedDelays')}</span>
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
              <h3>🏭️ {t('scheduling.craneAllocationDetails')}</h3>
              <div className="schedule-table-container">
                <table className="schedule-table">
                  <thead>
                    <tr>
                      <th>{t('scheduling.vessel')}</th>
                      <th>{t('scheduling.startTime')}</th>
                      <th>{t('scheduling.endTime')}</th>
                      <th>{t('scheduling.cranesUsed')}</th>
                      <th>{t('scheduling.duration')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {multiCraneResult.craneAllocations.map((allocation, index) => {
                      const craneNum = (allocation as any).craneNumber || 1;
                      return (
                        <tr key={index} className={craneNum === 2 ? 'best-result' : ''}>
                          <td><strong>{allocation.vesselRef}</strong></td>
                          <td>{formatDateTime(allocation.startTime)}</td>
                          <td>{formatDateTime(allocation.endTime)}</td>
                          <td>
                            <strong style={{ color: craneNum === 2 ? '#28a745' : '#007bff' }}>
                              {t('scheduling.crane')} {craneNum}
                            </strong>
                          </td>
                          <td>{allocation.endTime - allocation.startTime + 1}h</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Best Schedule Display */}
          {multiCraneResult.multiCraneUsed && multiCraneResult.multiCraneSchedule && (
            <>
              <h3>📅 {t('scheduling.optimizedMultiCraneSchedule')}</h3>
              <div className="schedule-table-container">
                <table className="schedule-table">
                  <thead>
                    <tr>
                      <th>{t('scheduling.order')}</th>
                      <th>{t('scheduling.vessel')}</th>
                      <th>{t('scheduling.startUnloading')}</th>
                      <th>{t('scheduling.endLoading')}</th>
                      <th>{t('scheduling.duration')}</th>
                      <th>{t('scheduling.status')}</th>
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
                              <span className="status-delayed">⚠️ {t('scheduling.delayed')}</span>
                            ) : (
                              <span className="status-ontime">✅ {t('scheduling.onTime')}</span>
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
