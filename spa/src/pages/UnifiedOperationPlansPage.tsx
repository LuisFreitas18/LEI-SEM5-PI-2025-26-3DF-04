/**
 * Unified Operation Plans Management Page
 * Combines US 4.1.3 (Search Plans) and US 4.1.5 (Missing Plans)
 */

import React, { useState, useEffect } from 'react';
import operationPlanService, {
  OperationPlanDetailed,
  SearchOperationPlansParams,
  VesselVisitWithoutPlan,
  RegeneratePlansRequest,
  RegeneratePlansResponse,
} from '@/services/api/operationPlanService';
import './UnifiedOperationPlansPage.css';

type TabType = 'search' | 'missing';

const ALGORITHMS = [
  { value: 'optimal', label: 'Optimal (Shortest Delay)' },
  { value: 'eat', label: 'EAT (Earliest Arrival Time)' },
  { value: 'edt', label: 'EDT (Earliest Departure Time)' },
  { value: 'spt', label: 'SPT (Shortest Processing Time)' },
  { value: 'mst', label: 'MST (Minimum Slack Time)' },
  { value: 'spt_improved', label: 'SPT Improved (Dynamic)' },
  { value: 'custom', label: 'Custom Weighted' },
];

const UnifiedOperationPlansPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('search');

  // === US 4.1.3 - Search Plans State ===
  const [searchStartDate, setSearchStartDate] = useState<string>('');
  const [searchEndDate, setSearchEndDate] = useState<string>('');
  const [searchVesselVisitId, setSearchVesselVisitId] = useState<string>('');
  const [sortBy, setSortBy] = useState<'startTime' | 'createdAt'>('startTime');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [operationPlans, setOperationPlans] = useState<OperationPlanDetailed[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchSuccess, setSearchSuccess] = useState<string | null>(null);

  // === US 4.1.5 - Missing Plans State ===
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [missingPlans, setMissingPlans] = useState<VesselVisitWithoutPlan[]>([]);
  const [missingLoading, setMissingLoading] = useState(false);
  const [missingError, setMissingError] = useState<string | null>(null);
  const [missingSuccess, setMissingSuccess] = useState<string | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('edt');
  const [regenerating, setRegenerating] = useState(false);
  const [regenerationResult, setRegenerationResult] = useState<RegeneratePlansResponse | null>(null);

  // Load search results on mount
  useEffect(() => {
    if (activeTab === 'search') {
      handleSearch();
    }
  }, []);

  // Load missing plans when tab changes or date changes
  useEffect(() => {
    if (activeTab === 'missing') {
      loadMissingPlans();
    }
  }, [activeTab, selectedDate]);

  // === US 4.1.3 - Search Functionality ===
  const handleSearch = async () => {
    try {
      setSearchLoading(true);
      setSearchError(null);
      setSearchSuccess(null);

      const params: SearchOperationPlansParams = {
        startDate: searchStartDate || undefined,
        endDate: searchEndDate || undefined,
        vesselVisitId: searchVesselVisitId || undefined,
        sortBy,
        sortOrder,
      };

      const response = await operationPlanService.searchOperationPlans(params);
      setOperationPlans(response.data);
      setSearchSuccess(`Found ${response.count} operation plan(s)`);
    } catch (err: any) {
      setSearchError(err.message || 'Failed to search operation plans');
      setOperationPlans([]);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleClearFilters = () => {
    setSearchStartDate('');
    setSearchEndDate('');
    setSearchVesselVisitId('');
    setSortBy('startTime');
    setSortOrder('asc');
    handleSearch();
  };

  // === US 4.1.5 - Missing Plans Functionality ===
  const loadMissingPlans = async () => {
    try {
      setMissingLoading(true);
      setMissingError(null);
      const data = await operationPlanService.getMissingPlansForDay(selectedDate);
      setMissingPlans(data);
    } catch (err: any) {
      setMissingError(err.message || 'Failed to load missing plans');
    } finally {
      setMissingLoading(false);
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
      setMissingError(null);
      setMissingSuccess(null);

      const request: RegeneratePlansRequest = {
        date: selectedDate,
        algorithm: selectedAlgorithm,
        createdBy: 'Current User',
      };

      const response = await operationPlanService.regeneratePlansForDay(request);
      setRegenerationResult(response);

      if (response.success) {
        setMissingSuccess(response.message);
        setTimeout(() => {
          loadMissingPlans();
          handleCloseDialog();
        }, 2000);
      } else {
        setMissingError(response.message);
      }
    } catch (err: any) {
      setMissingError(err.message || 'Failed to regenerate plans');
    } finally {
      setRegenerating(false);
    }
  };

  // === Utility Functions ===
  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString();
  };

  return (
    <div className="unified-operation-plans-page">
      {/* Page Header */}
      <div className="page-header">
        <h1>📋 Operation Plans Management</h1>
        <p className="subtitle">Search existing plans and identify missing ones</p>
      </div>

      {/* Tab Navigation */}
      <div className="tabs-container">
        <button
          className={`tab-button ${activeTab === 'search' ? 'active' : ''}`}
          onClick={() => setActiveTab('search')}
        >
          🔍 Search Plans (US 4.1.3)
        </button>
        <button
          className={`tab-button ${activeTab === 'missing' ? 'active' : ''}`}
          onClick={() => setActiveTab('missing')}
        >
          ⚠️ Missing Plans (US 4.1.5)
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'search' && (
          <div className="search-tab">
            {/* Search Filters */}
            <div className="filters-card">
              <h2>🔍 Search Filters</h2>
              <div className="filters-grid">
                <div className="filter-group">
                  <label htmlFor="start-date">Start Date</label>
                  <input
                    id="start-date"
                    type="date"
                    value={searchStartDate}
                    onChange={(e) => setSearchStartDate(e.target.value)}
                    className="date-input"
                  />
                </div>

                <div className="filter-group">
                  <label htmlFor="end-date">End Date</label>
                  <input
                    id="end-date"
                    type="date"
                    value={searchEndDate}
                    onChange={(e) => setSearchEndDate(e.target.value)}
                    className="date-input"
                  />
                </div>

                <div className="filter-group">
                  <label htmlFor="vessel-id">Vessel Visit ID</label>
                  <input
                    id="vessel-id"
                    type="text"
                    value={searchVesselVisitId}
                    onChange={(e) => setSearchVesselVisitId(e.target.value)}
                    placeholder="e.g., VVN-2025-001"
                    className="text-input"
                  />
                </div>

                <div className="filter-group">
                  <label htmlFor="sort-by">Sort By</label>
                  <select
                    id="sort-by"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'startTime' | 'createdAt')}
                    className="select-input"
                  >
                    <option value="startTime">Start Time</option>
                    <option value="createdAt">Creation Date</option>
                  </select>
                </div>

                <div className="filter-group">
                  <label htmlFor="sort-order">Sort Order</label>
                  <select
                    id="sort-order"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                    className="select-input"
                  >
                    <option value="asc">Ascending</option>
                    <option value="desc">Descending</option>
                  </select>
                </div>
              </div>

              <div className="filter-actions">
                <button
                  onClick={handleSearch}
                  disabled={searchLoading}
                  className="btn btn-primary"
                >
                  {searchLoading ? '⏳ Searching...' : '🔍 Search'}
                </button>
                <button
                  onClick={handleClearFilters}
                  disabled={searchLoading}
                  className="btn btn-secondary"
                >
                  ❌ Clear Filters
                </button>
              </div>
            </div>

            {/* Search Alerts */}
            {searchError && (
              <div className="alert alert-error">
                <span>❌ {searchError}</span>
                <button onClick={() => setSearchError(null)} className="close-btn">×</button>
              </div>
            )}
            {searchSuccess && (
              <div className="alert alert-success">
                <span>✅ {searchSuccess}</span>
                <button onClick={() => setSearchSuccess(null)} className="close-btn">×</button>
              </div>
            )}

            {/* Search Results Table */}
            <div className="results-card">
              <h2>📊 Search Results ({operationPlans.length})</h2>
              {searchLoading ? (
                <div className="loading-spinner">
                  <div className="spinner"></div>
                  <p>Loading operation plans...</p>
                </div>
              ) : operationPlans.length === 0 ? (
                <div className="empty-state">
                  <p>No operation plans found. Try adjusting your search filters.</p>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Vessel Visit ID</th>
                        <th>Visit ID</th>
                        <th>Dock</th>
                        <th>Loading Window</th>
                        <th>Unloading Window</th>
                        <th>Resources</th>
                        <th>Algorithm</th>
                        <th>Created By</th>
                        <th>Created At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {operationPlans.map((plan) => (
                        <tr key={plan.id}>
                          <td>{plan.vesselVisitId}</td>
                          <td>{plan.visitId}</td>
                          <td>
                            {plan.dockId ? (
                              <span className="dock-badge">{plan.dockId}</span>
                            ) : (
                              'N/A'
                            )}
                          </td>
                          <td>
                            {formatDateTime(plan.timeWindowLoading.start)} -{' '}
                            {formatDateTime(plan.timeWindowLoading.end)}
                          </td>
                          <td>
                            {formatDateTime(plan.timeWindowUnloading.start)} -{' '}
                            {formatDateTime(plan.timeWindowUnloading.end)}
                          </td>
                          <td>
                            <div className="resource-list">
                              {plan.assignedResourcesIds.map((resourceId) => (
                                <span key={resourceId} className="resource-badge">
                                  {resourceId}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td>
                            <span className="algorithm-badge">
                              {plan.metadata.algorithmUsed}
                            </span>
                          </td>
                          <td>{plan.metadata.author}</td>
                          <td>{formatDate(plan.metadata.creationDate)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'missing' && (
          <div className="missing-tab">
            {/* Date Selection */}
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
                disabled={missingLoading}
              >
                🔄 Refresh
              </button>
              {missingPlans.length > 0 && (
                <button
                  className="btn btn-primary"
                  onClick={handleOpenRegenerateDialog}
                  disabled={missingLoading}
                >
                  🔄 Regenerate Plans for {new Date(selectedDate).toLocaleDateString()}
                </button>
              )}
            </div>

            {/* Missing Plans Alerts */}
            {missingError && (
              <div className="alert alert-error">
                <span>❌ {missingError}</span>
                <button onClick={() => setMissingError(null)} className="close-btn">×</button>
              </div>
            )}
            {missingSuccess && (
              <div className="alert alert-success">
                <span>✅ {missingSuccess}</span>
                <button onClick={() => setMissingSuccess(null)} className="close-btn">×</button>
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

              {missingLoading ? (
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
          </div>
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

export default UnifiedOperationPlansPage;
