/**
 * US 4.1.7 - Create Vessel Visit Execution (VVE) Page
 * Allows Logistics Operators to create VVE records when vessels arrive
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import vesselVisitExecutionService from '../services/api/vesselVisitExecutionService';
import vesselVisitService from '../services/api/vesselVisitService';
import { VesselVisit } from '../types/vesselVisit.types';
import { useAuth } from '../contexts/AuthContext';
import './CreateVesselVisitExecutionPage.css';

const CreateVesselVisitExecutionPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Form state
  const [vesselVisits, setVesselVisits] = useState<VesselVisit[]>([]);
  const [selectedVVN, setSelectedVVN] = useState<string>('');
  const [selectedVesselVisit, setSelectedVesselVisit] = useState<VesselVisit | null>(null);
  const [actualArrivalTime, setActualArrivalTime] = useState<string>('');
  const [dockId, setDockId] = useState<string>('');
  const [noteText, setNoteText] = useState<string>('');
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [loadingVVs, setLoadingVVs] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Load available vessel visits (SCHEDULED or CONFIRMED status)
  useEffect(() => {
    loadVesselVisits();
  }, []);

  // Update form when VVN is selected
  useEffect(() => {
    if (selectedVVN) {
      const vv = vesselVisits.find(v => v.id === selectedVVN);
      setSelectedVesselVisit(vv || null);
      
      if (vv) {
        // Pre-fill actual arrival time with current time
        const now = new Date();
        setActualArrivalTime(now.toISOString().slice(0, 16)); // Format: YYYY-MM-DDTHH:mm
        
        // Pre-fill dock if available
        if (vv.dock) {
          setDockId(vv.dock.id);
        }
      }
    } else {
      setSelectedVesselVisit(null);
    }
  }, [selectedVVN, vesselVisits]);

  const loadVesselVisits = async () => {
    try {
      setLoadingVVs(true);
      setError(null);
      
      // Get all vessel visits
      const allVVs = await vesselVisitService.getAllVesselVisits();
      
      setVesselVisits(allVVs);
      
      if (allVVs.length === 0) {
        setError('No vessel visits available for execution creation.');
      }
    } catch (err) {
      console.error('Error loading vessel visits:', err);
      setError('Failed to load vessel visits. Please try again.');
    } finally {
      setLoadingVVs(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedVVN) {
      setError('Please select a Vessel Visit Notification (VVN)');
      return;
    }
    
    if (!actualArrivalTime) {
      setError('Actual arrival time is required');
      return;
    }
    
    if (!selectedVesselVisit) {
      setError('Selected vessel visit not found');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      
      // Prepare VVE creation data (US 4.1.7 requirements)
      const vveData = {
        vesselVisitId: selectedVVN,              // VVN reference
        vesselId: selectedVesselVisit.vessel?.id || 'UNKNOWN', // Vessel identifier
        actualArrivalTime: new Date(actualArrivalTime).toISOString(), // Actual arrival time
        createdBy: user?.profile?.sub || user?.profile?.email || 'unknown', // Creator user ID
        dockId: dockId || undefined,
        note: noteText ? {
          userId: user?.profile?.sub || user?.profile?.email || 'unknown',
          timestamp: new Date().toISOString(),
          text: noteText
        } : undefined
      };
      
      const createdVVE = await vesselVisitExecutionService.createExecution(vveData);
      
      setSuccess(`✓ Vessel Visit Execution created successfully! Status: ${createdVVE.status}`);
      
      // Reset form
      setTimeout(() => {
        navigate('/vessel-visit-executions');
      }, 2000);
      
    } catch (err: any) {
      console.error('Error creating VVE:', err);
      
      if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else if (err.message) {
        setError(err.message);
      } else {
        setError('Failed to create Vessel Visit Execution. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate(-1);
  };

  return (
    <div className="create-vve-page">
      <div className="page-header">
        <h1>Create Vessel Visit Execution</h1>
        <p className="subtitle">US 4.1.7 - Record vessel arrival and start operations monitoring</p>
      </div>

      {error && (
        <div className="alert alert-error">
          <strong>Error:</strong> {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          {success}
        </div>
      )}

      {loadingVVs ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading vessel visits...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="vve-form">
          {/* Step 1: Select Vessel Visit */}
          <div className="form-section">
            <h2>1. Select Vessel Visit Notification (VVN)</h2>
            <div className="form-group">
              <label htmlFor="vvn-select">
                Vessel Visit <span className="required">*</span>
              </label>
              <select
                id="vvn-select"
                value={selectedVVN}
                onChange={(e) => setSelectedVVN(e.target.value)}
                required
                disabled={loading}
              >
                <option value="">-- Select a Vessel Visit --</option>
                {vesselVisits.map(vv => (
                  <option key={vv.id} value={vv.id}>
                    {vv.id} - {vv.vessel?.vesselName || 'Unknown'} (ETA: {new Date(vv.eta).toLocaleString()})
                  </option>
                ))}
              </select>
              <small className="help-text">
                Select the vessel visit that has arrived at the port
              </small>
            </div>

            {selectedVesselVisit && (
              <div className="vv-details-card">
                <h3>Selected Vessel Visit Details</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="label">VVN ID:</span>
                    <span className="value">{selectedVesselVisit.id}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Visit ID:</span>
                    <span className="value">{selectedVesselVisit.visitId}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Vessel:</span>
                    <span className="value">{selectedVesselVisit.vessel?.vesselName || 'Unknown'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Vessel ID:</span>
                    <span className="value">{selectedVesselVisit.vessel?.id || 'N/A'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Estimated Arrival:</span>
                    <span className="value">{new Date(selectedVesselVisit.eta).toLocaleString()}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Estimated Departure:</span>
                    <span className="value">{new Date(selectedVesselVisit.etd).toLocaleString()}</span>
                  </div>
                  {selectedVesselVisit.dock && (
                    <div className="detail-item">
                      <span className="label">Assigned Dock:</span>
                      <span className="value">{selectedVesselVisit.dock.id}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Step 2: Record Actual Arrival */}
          {selectedVesselVisit && (
            <>
              <div className="form-section">
                <h2>2. Record Actual Arrival Time</h2>
                <div className="form-group">
                  <label htmlFor="actual-arrival">
                    Actual Arrival Time at Port <span className="required">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    id="actual-arrival"
                    value={actualArrivalTime}
                    onChange={(e) => setActualArrivalTime(e.target.value)}
                    required
                    disabled={loading}
                  />
                  <small className="help-text">
                    Enter the actual time the vessel arrived at the port
                  </small>
                </div>

                <div className="form-group">
                  <label htmlFor="dock-id">
                    Dock ID (Optional)
                  </label>
                  <input
                    type="text"
                    id="dock-id"
                    value={dockId}
                    onChange={(e) => setDockId(e.target.value)}
                    placeholder="e.g., DOCK-001"
                    disabled={loading}
                  />
                  <small className="help-text">
                    Leave empty if dock not yet assigned
                  </small>
                </div>
              </div>

              {/* Step 3: Add Notes (Optional) */}
              <div className="form-section">
                <h2>3. Additional Notes (Optional)</h2>
                <div className="form-group">
                  <label htmlFor="notes">Notes</label>
                  <textarea
                    id="notes"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    rows={4}
                    placeholder="Add any relevant notes about the vessel arrival..."
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Summary */}
              <div className="form-section summary-section">
                <h2>Summary</h2>
                <div className="summary-card">
                  <p>
                    <strong>Creating Vessel Visit Execution for:</strong>
                  </p>
                  <ul>
                    <li>VVN: {selectedVVN}</li>
                    <li>Vessel: {selectedVesselVisit.vessel?.vesselName || 'Unknown'} ({selectedVesselVisit.vessel?.id || 'N/A'})</li>
                    <li>Actual Arrival: {actualArrivalTime ? new Date(actualArrivalTime).toLocaleString() : 'Not set'}</li>
                    <li>Initial Status: <strong>In Progress</strong></li>
                    <li>Created By: {user?.profile?.preferred_username || user?.profile?.name || user?.profile?.email || 'Current user'}</li>
                  </ul>
                  <p className="info-note">
                    ℹ️ A unique VVE identifier will be automatically generated (format: VVE-YYYY-###)
                  </p>
                </div>
              </div>

              {/* Form Actions */}
              <div className="form-actions">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="btn btn-secondary"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-small"></span>
                      Creating VVE...
                    </>
                  ) : (
                    'Create Vessel Visit Execution'
                  )}
                </button>
              </div>
            </>
          )}
        </form>
      )}
    </div>
  );
};

export default CreateVesselVisitExecutionPage;
