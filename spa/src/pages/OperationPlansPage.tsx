/**
 * US 4.1.5 - Operation Plans Page
 * Displays Vessel Visits without Operation Plans and allows regeneration
 */

import React, { useState, useEffect } from 'react';
import operationPlanService, {
  VesselVisitWithoutPlan,
  RegeneratePlansRequest,
  RegeneratePlansResponse,
} from '@/services/api/operationPlanService';
import './OperationPlansPage.css';

const ALGORITHMS = [
  { value: 'optimal', label: 'Optimal (Shortest Delay)' },
  { value: 'eat', label: 'EAT (Earliest Arrival Time)' },
  { value: 'edt', label: 'EDT (Earliest Departure Time)' },
  { value: 'spt', label: 'SPT (Shortest Processing Time)' },
  { value: 'mst', label: 'MST (Minimum Slack Time)' },
  { value: 'spt_improved', label: 'SPT Improved (Dynamic)' },
  { value: 'custom', label: 'Custom Weighted' },
];

const OperationPlansPage: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [missingPlans, setMissingPlans] = useState<VesselVisitWithoutPlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Regeneration dialog state
  const [showDialog, setShowDialog] = useState(false);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('edt');
  const [regenerating, setRegenerating] = useState(false);
  const [regenerationResult, setRegenerationResult] = useState<RegeneratePlansResponse | null>(null);

  useEffect(() => {
    loadMissingPlans();
  }, [selectedDate]);

  const loadMissingPlans = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await operationPlanService.getMissingPlansForDay(selectedDate);
      setMissingPlans(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load missing plans');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenRegenerateDialog = () => {
    setShowDialog(true);
    setRegenerationResult(null);
  };

  const handleCloseDialog = () => {
    setShowDialog(false);
    setRegenerationResult(null);
  };

  const handleRegeneratePlans = async () => {
    try {
      setRegenerating(true);
      setError(null);
      setSuccess(null);

      const request: RegeneratePlansRequest = {
        date: selectedDate,
        algorithm: selectedAlgorithm,
        createdBy: 'Current User', // TODO: Get from auth context
      };

      const response = await operationPlanService.regeneratePlansForDay(request);
      setRegenerationResult(response);

      if (response.success) {
        setSuccess(response.message);
        setTimeout(() => {
          loadMissingPlans();
          handleCloseDialog();
        }, 2000);
      } else {
        setError(response.message);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to regenerate plans');
    } finally {
      setRegenerating(false);
    }
  };

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="operation-plans-page">
      <div className="page-header">
        <h1>Operation Plans Management</h1>
        <p className="subtitle">US 4.1.5 - Identify and generate missing operation plans</p>
      </div>

      {/* Date Selection and Actions */}
      <div className="controls-section">
        <div className="control-group">
          <label htmlFor="date-picker">Select Date:</label>
          <input
            id="date-picker"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="date-input"
          />
        </div>
        <button
          className="btn btn-secondary"
          onClick={loadMissingPlans}
          disabled={loading}
        >
          🔄 Refresh
        </button>
        {missingPlans.length > 0 && (
          <button
            className="btn btn-primary"
            onClick={handleOpenRegenerateDialog}
            disabled={loading}
          >
            Regenerate Plans for {new Date(selectedDate).toLocaleDateString()}
          </button>
        )}
      </div>

      {/* Alerts */}
      {error && (
        <div className="alert alert-error">
          <span>❌ {error}</span>
          <button onClick={() => setError(null)} className="close-btn">×</button>
        </div>
      )}
      {success && (
        <div className="alert alert-success">
          <span>✅ {success}</span>
          <button onClick={() => setSuccess(null)} className="close-btn">×</button>
        </div>
      )}

      {/* Missing Plans Table */}
      <div className="table-container">
        <div className="table-header">
          <h2>
            ⚠️ Vessel Visits Without Operation Plans
            <span className={`badge ${missingPlans.length > 0 ? 'badge-warning' : 'badge-success'}`}>
              {missingPlans.length} missing
            </span>
          </h2>
        </div>

        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading...</p>
          </div>
        ) : missingPlans.length === 0 ? (
          <div className="alert alert-success">
            ✅ All vessel visits for {new Date(selectedDate).toLocaleDateString()} have operation plans!
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Visit ID</th>
                <th>Vessel Name</th>
                <th>ETA</th>
                <th>ETD</th>
                <th>Dock</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {missingPlans.map((visit) => (
                <tr key={visit.id}>
                  <td>{visit.visitId}</td>
                  <td>{visit.vesselName}</td>
                  <td>{formatDateTime(visit.eta)}</td>
                  <td>{formatDateTime(visit.etd)}</td>
                  <td>{visit.dockId || 'N/A'}</td>
                  <td>
                    <span className="status-badge status-warning">{visit.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Regeneration Dialog */}
      {showDialog && (
        <div className="modal-overlay" onClick={handleCloseDialog}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>⚠️ Regenerate Operation Plans</h2>
              <button className="close-btn" onClick={handleCloseDialog}>×</button>
            </div>

            <div className="modal-body">
              <div className="alert alert-warning">
                <strong>Warning:</strong> Regenerating plans will <strong>overwrite all existing plans</strong>{' '}
                for {new Date(selectedDate).toLocaleDateString()}. This action cannot be undone.
              </div>

              <div className="form-group">
                <label htmlFor="algorithm-select">Scheduling Algorithm:</label>
                <select
                  id="algorithm-select"
                  value={selectedAlgorithm}
                  onChange={(e) => setSelectedAlgorithm(e.target.value)}
                  disabled={regenerating}
                  className="select-input"
                >
                  {ALGORITHMS.map((alg) => (
                    <option key={alg.value} value={alg.value}>
                      {alg.label}
                    </option>
                  ))}
                </select>
              </div>

              <p className="help-text">
                The selected algorithm will be used to optimize the scheduling of all vessel visits for the selected day.
              </p>

              {regenerationResult && (
                <div className={`alert ${regenerationResult.success ? 'alert-success' : 'alert-error'}`}>
                  {regenerationResult.message}
                  {regenerationResult.success && (
                    <div style={{ marginTop: '8px' }}>
                      <p>• Plans Created: {regenerationResult.plansCreated}</p>
                      <p>• Plans Overwritten: {regenerationResult.plansOverwritten}</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={handleCloseDialog}
                disabled={regenerating}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleRegeneratePlans}
                disabled={regenerating}
              >
                {regenerating ? '⏳ Regenerating...' : '🔄 Confirm & Regenerate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OperationPlansPage;
