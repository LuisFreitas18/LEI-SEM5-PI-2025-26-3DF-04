/**
 * Unified Vessel Visit Executions Page
 * US 4.1.10 - Search and list VVEs (List tab)
 * US 4.1.7 - Create new VVE when vessel arrives (Create tab)
 * 
 * Tabbed Interface Pattern:
 * - List VVEs: Search filters, statistics cards, table/timeline views, execution details modal
 * - Create VVE: Multi-step form to record vessel arrival and start execution tracking
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { VesselVisit } from '@/types/vesselVisit.types';
import { Dock } from '@/types/dock.types';
import vesselVisitService from '@/services/api/vesselVisitService';
import dockService from '@/services/api/dockService';
import vesselVisitExecutionService, {
  VesselVisitExecution,
  SearchFilters,
  ExecutionStatistics,
} from '@/services/api/vesselVisitExecutionService';
import './VesselVisitExecutionsPage.css';

const VesselVisitExecutionsPage: React.FC = () => {
  const { hasRole, user } = useAuth();
  const isLogisticsOperator = hasRole('LogisticsOperator');
  const isAdmin = hasRole('Administrator');

  // Tab state
  const [activeTab, setActiveTab] = useState<'list' | 'create'>('list');

  // Authorization check
  if (!isLogisticsOperator && !isAdmin) {
    return (
      <div className="access-denied">
        <h1>🚫 Access Denied</h1>
        <p>Only Logistics Operators and Administrators can access this page.</p>
      </div>
    );
  }

  // State
  const [executions, setExecutions] = useState<VesselVisitExecution[]>([]);
  const [statistics, setStatistics] = useState<ExecutionStatistics | null>(null);
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedExecution, setSelectedExecution] = useState<VesselVisitExecution | null>(null);

  // Filter state
  const [filters, setFilters] = useState<SearchFilters>({
    startDate: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });

  // View mode
  const [viewMode, setViewMode] = useState<'table' | 'timeline'>('table');

  // Create VVE tab state (US 4.1.7)
  const [vesselVisits, setVesselVisits] = useState<VesselVisit[]>([]);
  const [docks, setDocks] = useState<Dock[]>([]);
  const [loadingVVs, setLoadingVVs] = useState(false);
  const [loadingDocks, setLoadingDocks] = useState(false);
  const [selectedVVN, setSelectedVVN] = useState('');
  const [actualArrivalTime, setActualArrivalTime] = useState('');
  const [dockId, setDockId] = useState('');
  const [noteText, setNoteText] = useState('');
  const [success, setSuccess] = useState<string | null>(null);

  // US 4.1.8: Update Berth Details state
  const [showBerthUpdateModal, setShowBerthUpdateModal] = useState(false);
  const [selectedVVEForUpdate, setSelectedVVEForUpdate] = useState<VesselVisitExecution | null>(null);
  const [newBerthTime, setNewBerthTime] = useState('');
  const [newDockId, setNewDockId] = useState('');
  const [updatingBerth, setUpdatingBerth] = useState(false);

  // Computed: selected vessel visit details
  const selectedVesselVisit = vesselVisits.find(vv => vv.visitId === selectedVVN);
  
  useEffect(() => {
    loadExecutions();
    loadStatistics();
    // Load docks for dock name lookup in table
    loadDocks();
  }, []);

  useEffect(() => {
    // Load vessel visits and docks when switching to create tab
    if (activeTab === 'create') {
      if (vesselVisits.length === 0) {
        loadVesselVisits();
      }
      if (docks.length === 0) {
        loadDocks();
      }
    }
  }, [activeTab]);

  const loadExecutions = async () => {
    try {
      setLoading(true);
      setError(null);

      const searchFilters: SearchFilters = {};
      if (filters.vesselName?.trim()) searchFilters.vesselName = filters.vesselName.trim();
      if (filters.startDate) searchFilters.startDate = new Date(filters.startDate).toISOString();
      if (filters.endDate) {
        const endDate = new Date(filters.endDate);
        endDate.setHours(23, 59, 59, 999);
        searchFilters.endDate = endDate.toISOString();
      }
      if (filters.status) searchFilters.status = filters.status;

      console.log('Search filters being sent:', searchFilters);
      const data = await vesselVisitExecutionService.searchExecutions(searchFilters);
      console.log('Loaded executions:', data);
      setExecutions(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load executions');
      console.error('Error loading executions:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadStatistics = async () => {
    try {
      setStatsLoading(true);
      const statsFilters: any = {};
      if (filters.startDate) statsFilters.startDate = new Date(filters.startDate).toISOString();
      if (filters.endDate) {
        const endDate = new Date(filters.endDate);
        endDate.setHours(23, 59, 59, 999);
        statsFilters.endDate = endDate.toISOString();
      }
      if (filters.vesselName?.trim()) statsFilters.vesselName = filters.vesselName.trim();

      console.log('Statistics filters being sent:', statsFilters);
      const stats = await vesselVisitExecutionService.getStatistics(statsFilters);
      setStatistics(stats);
    } catch (err: any) {
      console.error('Error loading statistics:', err);
    } finally {
      setStatsLoading(false);
    }
  };

  const handleSearch = () => {
    loadExecutions();
    loadStatistics();
  };

  const handleClearFilters = () => {
    setFilters({
      startDate: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
    });
    // Automatically reload with cleared filters
    setTimeout(() => {
      loadExecutions();
      loadStatistics();
    }, 0);
  };

  // US 4.1.7: Load vessel visits for create form
  const loadVesselVisits = async () => {
    try {
      setLoadingVVs(true);
      setError(null);

      const allVVs = await vesselVisitService.getAllVesselVisits();
      console.log('Loaded vessel visits:', allVVs);
      
      setVesselVisits(allVVs);

      if (allVVs.length === 0) {
        setError('No vessel visits found. Please create vessel visits first.');
      }
    } catch (err) {
      console.error('Error loading vessel visits:', err);
      setError('Failed to load vessel visits. Please try again.');
    } finally {
      setLoadingVVs(false);
    }
  };

  // US 4.1.7: Load docks for dropdown
  const loadDocks = async () => {
    try {
      setLoadingDocks(true);
      const allDocks = await dockService.getAllDocks();
      setDocks(allDocks);
    } catch (err) {
      console.error('Error loading docks:', err);
      // Non-critical error - docks are optional
    } finally {
      setLoadingDocks(false);
    }
  };

  // US 4.1.7: Handle VVE creation form submission
  const handleCreateSubmit = async (e: React.FormEvent) => {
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
        vesselVisitId: selectedVVN,
        vesselId: selectedVesselVisit.vessel?.imoNumber || selectedVesselVisit.vessel?.vesselName || 'UNKNOWN',
        actualArrivalTime: new Date(actualArrivalTime).toISOString(),
        createdBy: user?.profile?.sub || user?.profile?.email || 'unknown',
        ...(dockId && { dockId }),
        ...(noteText && { 
          logs: [{
            author: user?.profile?.sub || user?.profile?.email || 'unknown',
            timestamp: new Date().toISOString(),
            message: noteText
          }]
        })
      };
      
      const createdVVE = await vesselVisitExecutionService.createExecution(vveData);
      
      setSuccess(`✓ Vessel Visit Execution created successfully! ID: ${createdVVE.visitExecutionId || createdVVE.id}, Status: ${createdVVE.status}`);
      
      // Reset form
      setSelectedVVN('');
      setActualArrivalTime('');
      setDockId('');
      setNoteText('');
      
      // Refresh executions list
      setTimeout(() => {
        loadExecutions();
        loadStatistics();
        setActiveTab('list');
        setSuccess(null);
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

  // US 4.1.8: Open update berth modal
  const handleOpenBerthUpdate = (execution: VesselVisitExecution) => {
    setSelectedVVEForUpdate(execution);
    setNewBerthTime(execution.berthingTime || '');
    setNewDockId(execution.dockId || '');
    setShowBerthUpdateModal(true);
    setError(null);
    setSuccess(null);
  };

  // US 4.1.8: Handle berth details update
  const handleUpdateBerthDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedVVEForUpdate) return;
    
    if (!newBerthTime && !newDockId) {
      setError('Please provide at least berth time or dock ID');
      return;
    }
    
    try {
      setUpdatingBerth(true);
      setError(null);
      setSuccess(null);
      
      const updateData: any = {
        author: user?.profile?.sub || user?.profile?.email || 'LogisticsOperator'
      };
      
      if (newBerthTime) {
        updateData.actualBerthTime = new Date(newBerthTime).toISOString();
      }
      
      if (newDockId) {
        updateData.actualDockId = newDockId;
      }
      
      const updated = await vesselVisitExecutionService.updateBerthingDetails(
        selectedVVEForUpdate.id,
        updateData
      );
      
      setSuccess(`✓ Berth details updated successfully!`);
      
      // Refresh list
      await loadExecutions();
      
      // Close modal after short delay
      setTimeout(() => {
        setShowBerthUpdateModal(false);
        setSelectedVVEForUpdate(null);
        setNewBerthTime('');
        setNewDockId('');
        setSuccess(null);
      }, 1500);
      
    } catch (err: any) {
      console.error('Error updating berth details:', err);
      setError(err.response?.data?.error || 'Failed to update berth details');
    } finally {
      setUpdatingBerth(false);
    }
  };

  const handleDelete = async (executionId: string, vesselVisitId: string) => {
    if (!window.confirm(`Are you sure you want to delete VVE for ${vesselVisitId}?`)) {
      return;
    }

    try {
      setLoading(true);
      await vesselVisitExecutionService.deleteExecution(executionId);
      setSuccess(`✓ Vessel Visit Execution deleted successfully!`);
      
      // Refresh list
      await loadExecutions();
      await loadStatistics();
      
      setTimeout(() => setSuccess(null), 2000);
    } catch (err: any) {
      console.error('Error deleting VVE:', err);
      setError(err.response?.data?.error || 'Failed to delete execution');
    } finally {
      setLoading(false);
    }
  };
  const formatDuration = (minutes?: number) => {
    if (minutes === undefined || minutes === null) return 'N/A';
    const hours = Math.floor(minutes / 60);
    const mins = Math.floor(minutes % 60);
    return `${hours}h ${mins}m`;
  };

  const formatDelay = (minutes?: number) => {
    if (!minutes && minutes !== 0) return 'On time';
    if (minutes < 0) return `${Math.abs(minutes)}m early`;
    return `${minutes}m late`;
  };

  // Format Visit ID to show user-friendly identifier instead of MongoDB ID
  const formatVisitId = (execution: VesselVisitExecution) => {
    // Prefer visitExecutionId if available (VVE-YYYY-### format)
    if (execution.visitExecutionId) {
      return execution.visitExecutionId;
    }
    
    // Otherwise, show vessel name + arrival date for readability
    if (execution.vesselName && execution.actualArrival) {
      const date = new Date(execution.actualArrival).toLocaleDateString('en-GB', { 
        day: '2-digit', 
        month: '2-digit', 
        year: '2-digit' 
      });
      return `${execution.vesselName}-${date}`;
    }
    
    // Fallback: show last 8 chars of MongoDB ID
    return execution.vesselVisitId.substring(execution.vesselVisitId.length - 8);
  };

  // Format Dock ID to show dock name instead of MongoDB ID
  const formatDockId = (dockId?: string) => {
    if (!dockId) return '-';
    
    // If no docks loaded yet, show loading state
    if (docks.length === 0) {
      return '⏳ Loading...';
    }
    
    // Mapping of old MongoDB ObjectIds to dock codes for legacy data
    const legacyDockMapping: Record<string, string> = {
      '111707eec4123b8f38ea36c1': 'DOCK-ALPHA-1',
      '111707eec4123b8f38ea36c5': 'DOCK-BETA-2',
      '111707eec4123b8f38ea36c3': 'DOCK-GAMMA-3',
      'b2403efb-32e5-4b49-8e5f-99f554d4a5ce': 'DOCK-ALPHA-1'
    };
    
    // Check if it's a legacy ID and map it
    const mappedDockId = legacyDockMapping[dockId] || dockId;
    
    // Try to find dock by ID (matches .NET GUID docks)
    let dock = docks.find(d => d.id === mappedDockId);
    
    // If not found, try to match by dockName (e.g., DOCK-ALPHA-1)
    if (!dock) {
      dock = docks.find(d => d.dockName === mappedDockId);
    }
    
    // If not found, try case-insensitive partial match
    if (!dock) {
      const dockIdUpper = mappedDockId.toUpperCase();
      dock = docks.find(d => 
        d.dockName?.toUpperCase() === dockIdUpper || 
        d.dockName?.toUpperCase().includes(dockIdUpper)
      );
    }
    
    if (dock) {
      return dock.dockName;
    }
    
    // Fallback: Show the dock ID if dock not found in loaded docks
    return mappedDockId;
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Completed': return 'badge-success';
      case 'InProgress': return 'badge-info';
      case 'Delayed': return 'badge-warning';
      case 'Cancelled': return 'badge-danger';
      default: return 'badge-secondary';
    }
  };

  const formatStatusLabel = (status: string) => {
    switch (status) {
      case 'InProgress': return 'In Progress';
      case 'Completed': return 'Completed';
      case 'Delayed': return 'Delayed';
      case 'Cancelled': return 'Cancelled';
      case 'Pending': return 'Pending';
      default: return status;
    }
  };

  return (
    <div className="vessel-visit-executions-page">
      <div className="page-header">
        <h1>📊 Vessel Visit Executions</h1>
        <p className="subtitle">Search, analyze, and create vessel visit execution records</p>
      </div>

      {/* Alerts */}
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

      {/* Tabs Container */}
      <div className="tabs-container">
        <button
          className={`tab-button ${activeTab === 'list' ? 'active' : ''}`}
          onClick={() => setActiveTab('list')}
        >
          📋 List VVEs
        </button>
        <button
          className={`tab-button ${activeTab === 'create' ? 'active' : ''}`}
          onClick={() => setActiveTab('create')}
        >
          ➕ Create VVE
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'list' && (
          <div className="list-vves-tab">
            {/* Filters Section */}
            <div className="filters-section">
        <h2>Search Filters</h2>
        <div className="filters-grid">
          <div className="filter-group">
            <label>Vessel Name</label>
            <input
              type="text"
              placeholder="Search by vessel name..."
              value={filters.vesselName || ''}
              onChange={(e) => setFilters({ ...filters, vesselName: e.target.value })}
            />
          </div>

          <div className="filter-group">
            <label>Start Date</label>
            <input
              type="date"
              value={filters.startDate || ''}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            />
          </div>

          <div className="filter-group">
            <label>End Date</label>
            <input
              type="date"
              value={filters.endDate || ''}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            />
          </div>

          <div className="filter-group">
            <label>Status</label>
            <select
              value={filters.status || ''}
              onChange={(e) => setFilters({ ...filters, status: e.target.value as any })}
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="InProgress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Delayed">Delayed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="filters-actions">
          <button className="btn btn-primary" onClick={handleSearch}>
            🔍 Search
          </button>
          <button className="btn btn-secondary" onClick={handleClearFilters}>
            ✖️ Clear Filters
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      {statistics && !statsLoading && (
        <div className="statistics-section">
          <h2>📈 Performance Metrics</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">📦</div>
              <div className="stat-content">
                <div className="stat-label">Total Executions</div>
                <div className="stat-value">{statistics.totalExecutions}</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <div className="stat-content">
                <div className="stat-label">Completed</div>
                <div className="stat-value">{statistics.completedExecutions}</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">⚡</div>
              <div className="stat-content">
                <div className="stat-label">Avg. Efficiency</div>
                <div className="stat-value">{statistics.averageEfficiency.toFixed(1)}%</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">⏱️</div>
              <div className="stat-content">
                <div className="stat-label">Avg. Delay</div>
                <div className="stat-value">{formatDuration(statistics.averageDelay)}</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">⚠️</div>
              <div className="stat-content">
                <div className="stat-label">Total Incidents</div>
                <div className="stat-value">{statistics.totalIncidents}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Mode Toggle */}
      <div className="view-mode-toggle">
        <button
          className={`toggle-btn ${viewMode === 'table' ? 'active' : ''}`}
          onClick={() => setViewMode('table')}
        >
          📋 Table View
        </button>
        <button
          className={`toggle-btn ${viewMode === 'timeline' ? 'active' : ''}`}
          onClick={() => setViewMode('timeline')}
        >
          📅 Timeline View
        </button>
      </div>

      {/* Results Section */}
      <div className="results-section">
        <div className="results-header">
          <h2>📋 Execution History</h2>
          <span className="results-count">{executions.length} results</span>
        </div>

        {error && (
          <div className="alert alert-error">
            ⚠️ {error}
          </div>
        )}

        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading executions...</p>
          </div>
        ) : executions.length === 0 ? (
          <div className="alert alert-info">
            ℹ️ No executions found for the selected filters.
          </div>
        ) : viewMode === 'table' ? (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Vessel</th>
                  <th>Visit ID</th>
                  <th>Arrival</th>
                  <th>Departure</th>
                  <th>Status</th>
                  <th>Dock</th>
                  <th>Turnaround</th>
                  <th>Berth Time</th>
                  <th>Waiting</th>
                  <th>Arr. Delay</th>
                  <th>Dep. Delay</th>
                  <th>Efficiency</th>
                  <th>Incidents</th>
                  <th>Notes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {executions.map((execution) => (
                  <tr key={execution.id}>
                    <td className="vessel-name">{execution.vesselName || 'N/A'}</td>
                    <td><span className="visit-id-badge">{formatVisitId(execution)}</span></td>
                    <td>{execution.actualArrival ? new Date(execution.actualArrival).toLocaleString() : 'N/A'}</td>
                    <td>{execution.actualDeparture ? new Date(execution.actualDeparture).toLocaleString() : 'N/A'}</td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(execution.status)}`}>
                        {formatStatusLabel(execution.status)}
                      </span>
                    </td>
                    <td><span className="dock-badge">{formatDockId(execution.dockId)}</span></td>
                    <td>{formatDuration(execution.totalTurnaroundTime)}</td>
                    <td>{formatDuration(execution.berthOccupancyTime)}</td>
                    <td>{formatDuration(execution.waitingTimeForBerthing)}</td>
                    <td className={execution.arrivalDelay && execution.arrivalDelay > 0 ? 'text-warning' : ''}>
                      {formatDelay(execution.arrivalDelay)}
                    </td>
                    <td className={execution.departureDelay && execution.departureDelay > 0 ? 'text-warning' : ''}>
                      {formatDelay(execution.departureDelay)}
                    </td>
                    <td>
                      {execution.efficiencyScore ? (
                        <span className={execution.efficiencyScore >= 80 ? 'text-success' : execution.efficiencyScore >= 60 ? 'text-warning' : 'text-danger'}>
                          {execution.efficiencyScore}%
                        </span>
                      ) : 'N/A'}
                    </td>
                    <td>
                      {execution.incidents.length > 0 ? (
                        <span className="badge badge-warning">{execution.incidents.length}</span>
                      ) : (
                        <span className="text-muted">0</span>
                      )}
                    </td>
                    <td>
                      {execution.operations && execution.operations.length > 0 && execution.operations[0].notes ? (
                        <span title={execution.operations[0].notes}>
                          {execution.operations[0].notes.length > 30 
                            ? execution.operations[0].notes.substring(0, 30) + '...' 
                            : execution.operations[0].notes}
                        </span>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '5px', justifyContent: 'flex-start' }}>
                        <button
                          className="btn btn-sm btn-info"
                          onClick={() => setSelectedExecution(execution)}
                          style={{ minWidth: '80px' }}
                        >
                          👁️ Details
                        </button>
                        {execution.status === 'InProgress' && (
                          <button
                            className="btn btn-sm btn-warning"
                            onClick={() => handleOpenBerthUpdate(execution)}
                            disabled={loading}
                            style={{ minWidth: '110px' }}
                            title="US 4.1.8 - Update actual berth time and dock"
                          >
                            🛥️ Update Berth
                          </button>
                        )}
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(execution.id, execution.vesselVisitId)}
                          disabled={loading}
                          style={{ minWidth: '80px' }}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="timeline-view">
            {executions.map((execution) => (
              <div key={execution.id} className="timeline-item">
                <div className="timeline-marker"></div>
                <div className="timeline-content">
                  <div className="timeline-header">
                    <h3>{execution.vesselName || 'Unknown Vessel'}</h3>
                    <span className={`badge ${getStatusBadgeClass(execution.status)}`}>
                      {formatStatusLabel(execution.status)}
                    </span>
                  </div>
                  <div className="timeline-meta">
                    <span>🆔 {execution.vesselVisitId}</span>
                    <span>📅 {execution.actualArrival ? new Date(execution.actualArrival).toLocaleDateString() : 'N/A'}</span>
                  </div>
                  <div className="timeline-metrics">
                    <div className="metric">
                      <span className="metric-label">Turnaround:</span>
                      <span className="metric-value">{formatDuration(execution.totalTurnaroundTime)}</span>
                    </div>
                    <div className="metric">
                      <span className="metric-label">Efficiency:</span>
                      <span className="metric-value">{execution.efficiencyScore || 'N/A'}%</span>
                    </div>
                    <div className="metric">
                      <span className="metric-label">Incidents:</span>
                      <span className="metric-value">{execution.incidents.length}</span>
                    </div>
                  </div>
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => setSelectedExecution(execution)}
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Execution Details Modal */}
      {selectedExecution && (
        <div 
          className="modal-overlay" 
          onClick={() => {
            console.log('Closing modal');
            setSelectedExecution(null);
          }}
        >
          <div 
            className="modal-content" 
            onClick={(e) => {
              console.log('Modal content clicked');
              e.stopPropagation();
            }}
          >
            <div className="modal-header">
              <h2>Execution Details</h2>
              <button 
                className="close-btn" 
                onClick={() => {
                  console.log('Close button clicked');
                  setSelectedExecution(null);
                }}
              >
                ✖️
              </button>
            </div>
            <div className="modal-body">
              <div className="detail-section">
                <h3>📋 General Information</h3>
                <div className="detail-grid">
                  <div><strong>Vessel:</strong> {selectedExecution.vesselName || 'N/A'}</div>
                  <div><strong>Visit ID:</strong> {selectedExecution.vesselVisitId || 'N/A'}</div>
                  <div><strong>Operation Plan:</strong> {selectedExecution.operationPlanId || 'N/A'}</div>
                  <div><strong>Status:</strong> <span className={`badge ${getStatusBadgeClass(selectedExecution.status)}`}>{formatStatusLabel(selectedExecution.status) || 'Unknown'}</span></div>
                </div>
              </div>

              <div className="detail-section">
                <h3>⏱️ Timeline</h3>
                <div className="detail-grid">
                  <div><strong>Planned Arrival:</strong> {selectedExecution.plannedArrival ? new Date(selectedExecution.plannedArrival).toLocaleString() : 'N/A'}</div>
                  <div><strong>Actual Arrival:</strong> {selectedExecution.actualArrival ? new Date(selectedExecution.actualArrival).toLocaleString() : 'N/A'}</div>
                  <div><strong>Berthing Time:</strong> {selectedExecution.berthingTime ? new Date(selectedExecution.berthingTime).toLocaleString() : 'N/A'}</div>
                  <div><strong>Planned Departure:</strong> {selectedExecution.plannedDeparture ? new Date(selectedExecution.plannedDeparture).toLocaleString() : 'N/A'}</div>
                  <div><strong>Actual Departure:</strong> {selectedExecution.actualDeparture ? new Date(selectedExecution.actualDeparture).toLocaleString() : 'N/A'}</div>
                  <div><strong>Dock:</strong> {formatDockId(selectedExecution.dockId)}</div>
                </div>
              </div>

              {/* US 4.1.8: Display dock discrepancy warning */}
              {selectedExecution.operations && selectedExecution.operations.some(op => op.notes?.includes('Dock discrepancy') || op.notes?.includes('WARNING')) && (
                <div className="detail-section">
                  <div className="warning-alert">
                    <h3>⚠️ Dock Discrepancy Detected</h3>
                    {selectedExecution.operations
                      .filter(op => op.notes?.includes('Dock discrepancy') || op.notes?.includes('WARNING'))
                      .map((op, idx) => (
                        <div key={idx} className="warning-message">
                          <strong>{new Date(op.actualStart).toLocaleString()}:</strong> {op.notes}
                        </div>
                      ))}
                  </div>
                </div>
              )}

              <div className="detail-section">
                <h3>📊 Performance Metrics</h3>
                <div className="metrics-grid">
                  <div className="metric-card">
                    <div className="metric-label">Total Turnaround Time</div>
                    <div className="metric-value">{formatDuration(selectedExecution.totalTurnaroundTime)}</div>
                  </div>
                  <div className="metric-card">
                    <div className="metric-label">Berth Occupancy Time</div>
                    <div className="metric-value">{formatDuration(selectedExecution.berthOccupancyTime)}</div>
                  </div>
                  <div className="metric-card">
                    <div className="metric-label">Waiting for Berthing</div>
                    <div className="metric-value">{formatDuration(selectedExecution.waitingTimeForBerthing)}</div>
                  </div>
                  <div className="metric-card">
                    <div className="metric-label">Arrival Delay</div>
                    <div className="metric-value">{formatDelay(selectedExecution.arrivalDelay)}</div>
                  </div>
                  <div className="metric-card">
                    <div className="metric-label">Departure Delay</div>
                    <div className="metric-value">{formatDelay(selectedExecution.departureDelay)}</div>
                  </div>
                  <div className="metric-card">
                    <div className="metric-label">Operation Delays</div>
                    <div className="metric-value">{formatDuration(selectedExecution.operationDelays)}</div>
                  </div>
                  <div className="metric-card">
                    <div className="metric-label">Efficiency Score</div>
                    <div className="metric-value">{selectedExecution.efficiencyScore || 'N/A'}%</div>
                  </div>
                </div>
              </div>

              {selectedExecution.operations && selectedExecution.operations.length > 0 && (
                <div className="detail-section">
                  <h3>🏗️ Operations</h3>
                  <div className="table-wrapper">
                    <table className="detail-table">
                      <thead>
                        <tr>
                          <th>Type</th>
                          <th>Status</th>
                          <th>Containers</th>
                          <th>Start</th>
                          <th>End</th>
                          <th>Resource</th>
                          <th>Notes</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedExecution.operations.map((op, idx) => (
                          <tr key={idx}>
                            <td>{op.operationType}</td>
                            <td>
                              <span className={`badge ${
                                op.executionStatus === 'Delayed' ? 'badge-warning' : 
                                op.executionStatus === 'Completed' ? 'badge-success' : 
                                op.executionStatus === 'Started' || op.executionStatus === 'InProgress' ? 'badge-info' : 'badge-secondary'
                              }`}>
                                {op.executionStatus === 'Delayed' && '⚠️ '}
                                {op.executionStatus === 'InProgress' ? 'In Progress' : op.executionStatus || 'N/A'}
                              </span>
                            </td>
                            <td>{op.containerCount}</td>
                            <td>{new Date(op.actualStart).toLocaleString()}</td>
                            <td>{new Date(op.actualEnd).toLocaleString()}</td>
                            <td>{op.assignedResourceId || 'N/A'}</td>
                            <td style={{ fontSize: '0.85rem', maxWidth: '200px' }}>
                              {op.notes || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {selectedExecution.incidents && selectedExecution.incidents.length > 0 && (
                <div className="detail-section">
                  <h3>⚠️ Incidents</h3>
                  <div className="incidents-list">
                    {selectedExecution.incidents.map((incident, index) => (
                      <div key={incident.id || index} className={`incident-card severity-${incident.severity?.toLowerCase() || 'low'}`}>
                        <div className="incident-header">
                          <span className={`severity-badge ${incident.severity?.toLowerCase() || 'low'}`}>
                            {incident.severity || 'Unknown'}
                          </span>
                          <span className="incident-date">
                            {incident.occurredAt ? new Date(incident.occurredAt).toLocaleString() : 'N/A'}
                          </span>
                        </div>
                        <div className="incident-description">{incident.description || 'No description'}</div>
                        {incident.resolvedAt && (
                          <div className="incident-resolved">
                            ✅ Resolved: {new Date(incident.resolvedAt).toLocaleString()}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      </div>
    )}

    {/* Create VVE Tab */}
    {activeTab === 'create' && (
      <div className="create-vve-tab">
        {loadingVVs ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading vessel visits...</p>
          </div>
        ) : (
          <form onSubmit={handleCreateSubmit} className="vve-form">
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
                  onChange={(e) => {
                    console.log('Selected VVN:', e.target.value);
                    setSelectedVVN(e.target.value);
                  }}
                  required
                  disabled={loading}
                >
                  <option value="">-- Select a Vessel Visit --</option>
                  {vesselVisits.map(vv => (
                    <option key={vv.id} value={vv.visitId}>
                      {vv.visitId} - {vv.vessel?.vesselName || 'Unknown'} (ETA: {new Date(vv.eta).toLocaleString()})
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
                      <span className="value">{String(selectedVesselVisit.visitId)}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Vessel:</span>
                      <span className="value">{String(selectedVesselVisit.vessel?.vesselName || 'Unknown')}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Vessel ID:</span>
                      <span className="value">{String(selectedVesselVisit.vessel?.imoNumber || selectedVesselVisit.vessel?.id || selectedVesselVisit.vessel?.vesselName || 'N/A')}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Estimated Arrival:</span>
                      <span className="value">{selectedVesselVisit.eta ? new Date(selectedVesselVisit.eta).toLocaleString() : 'N/A'}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Estimated Departure:</span>
                      <span className="value">{selectedVesselVisit.etd ? new Date(selectedVesselVisit.etd).toLocaleString() : 'N/A'}</span>
                    </div>
                    {selectedVesselVisit.dock && (
                      <div className="detail-item">
                        <span className="label">Assigned Dock:</span>
                        <span className="value">{String(selectedVesselVisit.dock.id)}</span>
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
                    <select
                      id="dock-id"
                      value={dockId}
                      onChange={(e) => setDockId(e.target.value)}
                      disabled={loading || loadingDocks}
                    >
                      <option value="">-- Select a dock --</option>
                      {docks.map((dock) => (
                        <option key={dock.id} value={dock.id}>
                          {dock.dockName} - {dock.dockLocation}
                        </option>
                      ))}
                    </select>
                    <small className="help-text">
                      {loadingDocks ? 'Loading docks...' : 'Leave empty if dock not yet assigned'}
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
                      <li>Vessel: {String(selectedVesselVisit.vessel?.vesselName || 'Unknown')} (IMO: {String(selectedVesselVisit.vessel?.imoNumber || 'N/A')})</li>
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
                    onClick={() => {
                      setSelectedVVN('');
                      setActualArrivalTime('');
                      setDockId('');
                      setNoteText('');
                      setError(null);
                      setSuccess(null);
                    }}
                    className="btn btn-secondary"
                    disabled={loading}
                  >
                    Clear Form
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
    )}

    {/* US 4.1.8: Update Berth Details Modal */}
    {showBerthUpdateModal && selectedVVEForUpdate && (
      <div className="modal-overlay" onClick={() => setShowBerthUpdateModal(false)}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h2>🛥️ Update Berthing Details</h2>
            <button className="close-btn" onClick={() => setShowBerthUpdateModal(false)}>×</button>
          </div>

          <div className="modal-body">
            <div className="info-banner">
              <strong>VVE:</strong> {formatVisitId(selectedVVEForUpdate)} | 
              <strong> Vessel:</strong> {selectedVVEForUpdate.vesselName} | 
              <strong> Status:</strong> {selectedVVEForUpdate.status}
            </div>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            <form onSubmit={handleUpdateBerthDetails}>
              <div className="form-group">
                <label htmlFor="berth-time">
                  Actual Berth Time
                </label>
                <input
                  type="datetime-local"
                  id="berth-time"
                  value={newBerthTime}
                  onChange={(e) => setNewBerthTime(e.target.value)}
                  disabled={updatingBerth}
                />
                <small className="help-text">
                  When the vessel actually berthed/docked
                </small>
              </div>

              <div className="form-group">
                <label htmlFor="dock-select">
                  Actual Dock Used
                </label>
                <select
                  id="dock-select"
                  value={newDockId}
                  onChange={(e) => setNewDockId(e.target.value)}
                  disabled={updatingBerth || loadingDocks}
                >
                  <option value="">-- Select Dock --</option>
                  {docks.map((dock) => (
                    <option key={dock.id} value={dock.id}>
                      {dock.dockName} - {dock.dockLocation}
                    </option>
                  ))}
                </select>
                <small className="help-text">
                  {loadingDocks ? 'Loading docks...' : 'If different from planned, a warning will be recorded'}
                </small>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  onClick={() => {
                    setShowBerthUpdateModal(false);
                    setError(null);
                  }}
                  className="btn btn-secondary"
                  disabled={updatingBerth}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={updatingBerth || (!newBerthTime && !newDockId)}
                >
                  {updatingBerth ? (
                    <>
                      <span className="spinner-small"></span>
                      Updating...
                    </>
                  ) : (
                    '✓ Update Berth Details'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    )}
    </div>
    </div>
  );
};

export default VesselVisitExecutionsPage;
