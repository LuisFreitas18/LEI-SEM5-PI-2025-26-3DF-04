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
import dockService from '@/services/api/dockService';
import { Dock } from '@/types/dock.types';
import staffMemberService from '@/services/api/staffMemberService';
import { StaffMember } from '@/types/staffMember.types';
import './UnifiedOperationPlansPage.css';

type TabType = 'search' | 'missing';

const ALGORITHMS = [
  { value: 'auto-select', label: '🤖 Auto-Select (Recommended)' },
  { value: 'optimal', label: 'Optimal (Shortest Delay)' },
  { value: 'genetic', label: '🧬 Genetic Algorithm' },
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
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('auto-select');
  const [applyRebalancing, setApplyRebalancing] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [regenerationResult, setRegenerationResult] = useState<RegeneratePlansResponse | null>(null);

  // === US 4.1.4 - Edit Plan State ===
  const [editingPlan, setEditingPlan] = useState<OperationPlanDetailed | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editFormData, setEditFormData] = useState({
    assignedResourcesIds: [] as string[],
    staffMemberIds: [] as string[],
    timeWindowLoadingStart: '',
    timeWindowLoadingEnd: '',
    timeWindowUnloadingStart: '',
    timeWindowUnloadingEnd: '',
    dockId: '',
    changeReason: '',
  });
  const [editWarnings, setEditWarnings] = useState<string[]>([]);
  const [editError, setEditError] = useState<string | null>(null);
  const [editSuccess, setEditSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [docks, setDocks] = useState<Dock[]>([]);
  const [docksLoading, setDocksLoading] = useState(false);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [staffLoading, setStaffLoading] = useState(false);

  // === Load Docks ===
  const loadDocks = async () => {
    setDocksLoading(true);
    try {
      const response = await dockService.getAllDocks();
      // Handle both array response and object response
      if (Array.isArray(response)) {
        setDocks(response);
      } else if ((response as any).success && (response as any).data) {
        setDocks((response as any).data);
      }
    } catch (error) {
      console.error('Failed to load docks:', error);
    } finally {
      setDocksLoading(false);
    }
  };

  // === Load Staff Members ===
  const loadStaffMembers = async () => {
    setStaffLoading(true);
    try {
      const response = await staffMemberService.getAllStaffMembers({ status: 'Available' });
      setStaffMembers(response);
    } catch (error) {
      console.error('Failed to load staff members:', error);
    } finally {
      setStaffLoading(false);
    }
  };

  // Load search results on mount
  useEffect(() => {
    if (activeTab === 'search') {
      handleSearch();
    }
    loadDocks();
    loadStaffMembers();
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
        applyRebalancing: applyRebalancing,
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

  // === US 4.1.4 - Edit Functionality ===
  const handleOpenEditModal = (plan: OperationPlanDetailed) => {
    setEditingPlan(plan);
    setEditFormData({
      assignedResourcesIds: plan.assignedResourcesIds || [],
      staffMemberIds: plan.staffMemberIds || [],
      timeWindowLoadingStart: plan.timeWindowLoading.start,
      timeWindowLoadingEnd: plan.timeWindowLoading.end,
      timeWindowUnloadingStart: plan.timeWindowUnloading.start,
      timeWindowUnloadingEnd: plan.timeWindowUnloading.end,
      dockId: plan.dockId || '',
      changeReason: '',
    });
    setEditWarnings([]);
    setEditError(null);
    setEditSuccess(null);
    setShowEditModal(true);
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setEditingPlan(null);
    setEditFormData({
      assignedResourcesIds: [],
      staffMemberIds: [],
      timeWindowLoadingStart: '',
      timeWindowLoadingEnd: '',
      timeWindowUnloadingStart: '',
      timeWindowUnloadingEnd: '',
      dockId: '',
      changeReason: '',
    });
    setEditWarnings([]);
    setEditError(null);
    setEditSuccess(null);
  };

  const handleUpdatePlan = async () => {
    if (!editingPlan) return;

    if (!editFormData.changeReason.trim()) {
      setEditError('Change reason is required');
      return;
    }

    try {
      setSaving(true);
      setEditError(null);
      setEditWarnings([]);

      const updates = {
        assignedResourcesIds: editFormData.assignedResourcesIds,
        staffMemberIds: editFormData.staffMemberIds,
        timeWindowLoading: {
          start: editFormData.timeWindowLoadingStart,
          end: editFormData.timeWindowLoadingEnd,
        },
        timeWindowUnloading: {
          start: editFormData.timeWindowUnloadingStart,
          end: editFormData.timeWindowUnloadingEnd,
        },
        dockId: editFormData.dockId,
        changeReason: editFormData.changeReason,
        author: 'Current User', // TODO: Get from auth context
      };

      const response = await operationPlanService.updateOperationPlan(editingPlan.id, updates);

      if (response.warnings && response.warnings.length > 0) {
        setEditWarnings(response.warnings);
        setEditSuccess('Operation Plan updated with warnings. Please review.');
        // Refresh the list but keep modal open so user can see warnings
        handleSearch();
      } else {
        setEditSuccess('Operation Plan updated successfully!');
        // Only close modal if no warnings - after 2 seconds
        setTimeout(() => {
          handleSearch();
          handleCloseEditModal();
        }, 2000);
      }
    } catch (err: any) {
      setEditError(err.response?.data?.error || err.message || 'Failed to update operation plan');
    } finally {
      setSaving(false);
    }
  };

  const handleResourceToggle = (resourceId: string) => {
    setEditFormData(prev => ({
      ...prev,
      assignedResourcesIds: prev.assignedResourcesIds.includes(resourceId)
        ? prev.assignedResourcesIds.filter(id => id !== resourceId)
        : [...prev.assignedResourcesIds, resourceId],
    }));
  };

  const handleStaffToggle = (staffId: string) => {
    setEditFormData(prev => ({
      ...prev,
      staffMemberIds: prev.staffMemberIds.includes(staffId)
        ? prev.staffMemberIds.filter(id => id !== staffId)
        : [...prev.staffMemberIds, staffId],
    }));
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
              <h2>📊 Search Results ({operationPlans?.length || 0})</h2>
              {searchLoading ? (
                <div className="loading-spinner">
                  <div className="spinner"></div>
                  <p>Loading operation plans...</p>
                </div>
              ) : operationPlans?.length === 0 ? (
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
                        <th>Staff</th>
                        <th>Algorithm</th>
                        <th>Created By</th>
                        <th>Created At</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {operationPlans?.map((plan) => (
                        <tr key={plan.id}>
                          <td>{plan.vesselVisitId}</td>
                          <td>{plan.visitId}</td>
                          <td>
                            {plan.dockId ? (
                              <span className="dock-badge">
                                {docks.find(d => d.id === plan.dockId)?.dockName || plan.dockId}
                              </span>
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
                            <div className="resource-list">
                              {plan.staffMemberIds && plan.staffMemberIds.length > 0 ? (
                                plan.staffMemberIds.map((staffId) => {
                                  const staff = staffMembers.find(s => s.id === staffId);
                                  return (
                                    <span key={staffId} className="resource-badge staff-badge">
                                      {staff?.shortName || staffId}
                                    </span>
                                  );
                                })
                              ) : (
                                <span className="text-muted">None</span>
                              )}
                            </div>
                          </td>
                          <td>
                            <span className="algorithm-badge">
                              {plan.metadata.algorithmUsed}
                            </span>
                          </td>
                          <td>{plan.metadata.author}</td>
                          <td>{formatDate(plan.metadata.creationDate)}</td>
                          <td>
                            <button
                              className="btn btn-sm btn-edit"
                              onClick={() => handleOpenEditModal(plan)}
                              title="Edit Operation Plan (US 4.1.4)"
                            >
                              ✏️ Edit
                            </button>
                          </td>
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
                <strong>Warning:</strong> Regenerating plans will <strong>overwrite all existing plans</strong> for {new Date(selectedDate).toLocaleDateString()}. This action cannot be undone.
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

              <div className="form-group" style={{ marginTop: '16px' }}>
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={applyRebalancing}
                    onChange={(e) => setApplyRebalancing(e.target.checked)}
                    disabled={regenerating}
                    style={{ marginRight: '8px' }}
                  />
                  <span>🔄 Apply Dock Rebalancing (if beneficial)</span>
                </label>
                <small style={{ display: 'block', marginTop: '4px', color: '#666' }}>
                  Optimize dock assignments before generating plans to minimize delays (applied if improvement &gt; 5%)
                </small>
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

      {/* US 4.1.4 - Edit Operation Plan Modal */}
      {showEditModal && editingPlan && (
        <div className="modal-overlay">
          <div className="modal-content modal-large">
            <div className="modal-header">
              <h2>✏️ Edit Operation Plan</h2>
              <button className="close-btn" onClick={handleCloseEditModal}>×</button>
            </div>

            <div className="modal-body">
              <div className="plan-info-section">
                <h3>📋 Plan Information</h3>
                <div className="info-grid">
                  <div><strong>Vessel Visit:</strong> {editingPlan.vesselVisitId}</div>
                  <div><strong>Visit ID:</strong> {editingPlan.visitId}</div>
                  <div><strong>Current Dock:</strong> {editingPlan.dockId ? (docks.find(d => d.id === editingPlan.dockId)?.dockName || editingPlan.dockId) : 'Not assigned'}</div>
                  <div><strong>Algorithm:</strong> {editingPlan.metadata.algorithmUsed}</div>
                </div>
              </div>

              {editError && (
                <div className="alert alert-error">
                  {editError}
                </div>
              )}

              {editSuccess && (
                <div className="alert alert-success">
                  {editSuccess}
                </div>
              )}

              {editWarnings.length > 0 && (
                <div className="alert alert-warning">
                  <strong>⚠️ Warnings:</strong>
                  <ul>
                    {editWarnings.map((warning, idx) => (
                      <li key={idx}>{warning}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="edit-form">
                <div className="form-section">
                  <h3>⏰ Time Windows</h3>
                  <div className="time-windows-grid">
                    <div className="form-group">
                      <label>Loading Start</label>
                      <input
                        type="datetime-local"
                        value={editFormData.timeWindowLoadingStart.slice(0, 16)}
                        onChange={(e) => setEditFormData(prev => ({
                          ...prev,
                          timeWindowLoadingStart: e.target.value + ':00.000Z'
                        }))}
                      />
                    </div>
                    <div className="form-group">
                      <label>Loading End</label>
                      <input
                        type="datetime-local"
                        value={editFormData.timeWindowLoadingEnd.slice(0, 16)}
                        onChange={(e) => setEditFormData(prev => ({
                          ...prev,
                          timeWindowLoadingEnd: e.target.value + ':00.000Z'
                        }))}
                      />
                    </div>
                    <div className="form-group">
                      <label>Unloading Start</label>
                      <input
                        type="datetime-local"
                        value={editFormData.timeWindowUnloadingStart.slice(0, 16)}
                        onChange={(e) => setEditFormData(prev => ({
                          ...prev,
                          timeWindowUnloadingStart: e.target.value + ':00.000Z'
                        }))}
                      />
                    </div>
                    <div className="form-group">
                      <label>Unloading End</label>
                      <input
                        type="datetime-local"
                        value={editFormData.timeWindowUnloadingEnd.slice(0, 16)}
                        onChange={(e) => setEditFormData(prev => ({
                          ...prev,
                          timeWindowUnloadingEnd: e.target.value + ':00.000Z'
                        }))}
                      />
                    </div>
                  </div>
                </div>

                <div className="form-section">
                  <h3>🏗️ Assigned Resources</h3>
                  <p className="help-text">Select/deselect resources (cranes, equipment)</p>
                  <div className="resources-checkboxes">
                    {['CRANE-01', 'CRANE-02', 'CRANE-03', 'CRANE-04', 'CRANE-05', 
                      'FORKLIFT-01', 'FORKLIFT-02', 'TRUCK-01', 'TRUCK-02'].map(resourceId => (
                      <label key={resourceId} className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={editFormData.assignedResourcesIds.includes(resourceId)}
                          onChange={() => handleResourceToggle(resourceId)}
                        />
                        {resourceId}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="form-section">
                  <h3>� Assigned Staff Members</h3>
                  <p className="help-text">Select/deselect staff members</p>
                  {staffLoading ? (
                    <p className="help-text">Loading staff members...</p>
                  ) : staffMembers.length === 0 ? (
                    <p className="help-text">No staff members available</p>
                  ) : (
                    <div className="resources-checkboxes">
                      {staffMembers.map(staff => (
                        <label key={staff.id} className="checkbox-label">
                          <input
                            type="checkbox"
                            checked={editFormData.staffMemberIds.includes(staff.id)}
                            onChange={() => handleStaffToggle(staff.id)}
                          />
                          {staff.shortName}
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                <div className="form-section">
                  <h3>�🚢 Dock Assignment</h3>
                  <div className="form-group">
                    <label>Dock (Optional)</label>
                    {docksLoading ? (
                      <p className="help-text">Loading docks...</p>
                    ) : (
                      <>
                        <select
                          value={editFormData.dockId}
                          onChange={(e) => setEditFormData(prev => ({
                            ...prev,
                            dockId: e.target.value
                          }))}
                        >
                          <option value="">-- No Dock Assigned --</option>
                          {docks.map((dock) => (
                            <option key={dock.id} value={dock.id}>
                              {dock.dockName} ({dock.dockLocation})
                            </option>
                          ))}
                        </select>
                        <small className="help-text">
                          {docks.length === 0 ? 'No docks available' : `${docks.length} dock(s) available`}
                        </small>
                      </>
                    )}
                  </div>
                </div>

                <div className="form-section">
                  <h3>📝 Change Reason (Required)</h3>
                  <div className="form-group">
                    <textarea
                      value={editFormData.changeReason}
                      onChange={(e) => setEditFormData(prev => ({
                        ...prev,
                        changeReason: e.target.value
                      }))}
                      placeholder="Explain why this plan is being modified (e.g., resource maintenance, time adjustment, etc.)"
                      rows={3}
                      required
                    />
                  </div>
                </div>

                {editingPlan.changeLogs && editingPlan.changeLogs.length > 0 && (
                  <div className="form-section">
                    <h3>📜 Change History</h3>
                    <div className="change-logs">
                      {editingPlan.changeLogs.map((log, idx) => (
                        <div key={idx} className="change-log-item">
                          <div><strong>{formatDateTime(log.timestamp)}</strong></div>
                          <div>By: {log.author}</div>
                          <div>Reason: {log.changeReason}</div>
                          <div>Algorithm: {log.algorithmUsed}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={handleCloseEditModal}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleUpdatePlan}
                disabled={saving || !editFormData.changeReason.trim()}
              >
                {saving ? '⏳ Saving...' : '💾 Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UnifiedOperationPlansPage;
