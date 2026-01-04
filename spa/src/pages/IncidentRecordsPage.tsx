/**
 * US 4.1.13 - Incident Records Management Page
 * Allows Logistics Operators to record and manage incidents affecting port operations
 * 
 * Features:
 * - List incidents with filters (vessel, date range, severity, status)
 * - Highlight active incidents
 * - Create/Edit/Resolve incidents
 * - Associate/Detach VVEs (all ongoing, specific, upcoming)
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import incidentRecordService, {
  IncidentRecord,
  IncidentType,
  IncidentStatus,
  SeverityLevel,
  GetIncidentRecordsFilters,
  CreateIncidentRecordRequest,
  UpdateIncidentRecordRequest
} from '@/services/api/incidentRecordService';
import vesselVisitExecutionService, { VesselVisitExecution } from '@/services/api/vesselVisitExecutionService';
import './IncidentRecordsPage.css';

const IncidentRecordsPage: React.FC = () => {
  const { hasRole, user } = useAuth();
  const isLogisticsOperator = hasRole('LogisticsOperator');
  const isAdmin = hasRole('Administrator');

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
  const [incidents, setIncidents] = useState<IncidentRecord[]>([]);
  const [incidentTypes, setIncidentTypes] = useState<IncidentType[]>([]);
  const [vveList, setVVEList] = useState<VesselVisitExecution[]>([]);
  const [vveIdToVisitIdMap, setVveIdToVisitIdMap] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Filter state
  const [searchVVEId, setSearchVVEId] = useState('');
  const [searchStartDate, setSearchStartDate] = useState('');
  const [searchEndDate, setSearchEndDate] = useState('');
  const [searchSeverity, setSearchSeverity] = useState<SeverityLevel | ''>('');
  const [searchStatus, setSearchStatus] = useState<IncidentStatus | ''>('');

  // Modal state - Create/Edit
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingIncident, setEditingIncident] = useState<IncidentRecord | null>(null);
  const [formData, setFormData] = useState({
    incidentTypeId: '',
    severityLevel: SeverityLevel.Minor,
    description: '',
    startTime: new Date().toISOString().slice(0, 16),
  });

  // Modal state - VVE Association
  const [showVVEModal, setShowVVEModal] = useState(false);
  const [associatingIncident, setAssociatingIncident] = useState<IncidentRecord | null>(null);
  const [vveAssociationMode, setVVEAssociationMode] = useState<'all-ongoing' | 'specific' | 'all-upcoming'>('specific');
  const [selectedVVEs, setSelectedVVEs] = useState<string[]>([]);

  // Load initial data
  useEffect(() => {
    loadIncidents();
    loadIncidentTypes();
    loadVVEs();
  }, []);

  // Apply filters when changed
  useEffect(() => {
    applyFilters();
  }, [searchVVEId, searchStartDate, searchEndDate, searchSeverity, searchStatus]);

  const loadIncidents = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await incidentRecordService.getIncidentRecords();
      setIncidents(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load incidents');
    } finally {
      setLoading(false);
    }
  };

  const loadIncidentTypes = async () => {
    try {
      const types = await incidentRecordService.getIncidentTypes();
      setIncidentTypes(types.filter(t => !t.isDeleted));
    } catch (err) {
      console.error('Failed to load incident types:', err);
    }
  };

  const loadVVEs = async () => {
    try {
      const executions = await vesselVisitExecutionService.searchExecutions({});
      setVVEList(executions);

      // Load VVE ID to Visit ID mapping (OEM MongoDB ID -> .NET Visit ID like VVE-2025-001)
      const idMap = await incidentRecordService.getMapWithIdToVisitConversion();
      setVveIdToVisitIdMap(idMap);
      console.log('✅ Loaded VVE ID to Visit ID mapping:', idMap.size, 'entries');
    } catch (err) {
      console.error('Failed to load VVEs:', err);
    }
  };

  const applyFilters = async () => {
    try {
      setLoading(true);
      const filterParams: GetIncidentRecordsFilters = {};

      if (searchVVEId) filterParams.vesselVisitExecutionId = searchVVEId;
      if (searchStartDate) filterParams.startDate = searchStartDate;
      if (searchEndDate) filterParams.endDate = searchEndDate;
      if (searchSeverity) filterParams.severityLevel = searchSeverity as SeverityLevel;
      if (searchStatus) filterParams.incidentStatus = searchStatus as IncidentStatus;

      const filtered = await incidentRecordService.getIncidentRecordsWithFilters(filterParams);
      setIncidents(filtered);
    } catch (err: any) {
      setError(err.message || 'Failed to filter incidents');
    } finally {
      setLoading(false);
    }
  };

  const handleClearFilters = () => {
    setSearchVVEId('');
    setSearchStartDate('');
    setSearchEndDate('');
    setSearchSeverity('');
    setSearchStatus('');
    loadIncidents();
  };

  // === CREATE INCIDENT ===
  const handleOpenCreateModal = () => {
    setFormData({
      incidentTypeId: '',
      severityLevel: SeverityLevel.Minor,
      description: '',
      startTime: new Date().toISOString().slice(0, 16),
    });
    setShowCreateModal(true);
  };

  const handleCloseCreateModal = () => {
    setShowCreateModal(false);
    setError(null);
    setSuccess(null);
  };

  const handleCreateIncident = async () => {
    try {
      if (!formData.incidentTypeId || !formData.description.trim()) {
        setError('Incident Type and Description are required');
        return;
      }

      setLoading(true);
      setError(null);

      const request: CreateIncidentRecordRequest = {
        incidentType: formData.incidentTypeId,
        severityLevel: formData.severityLevel,
        description: formData.description,
        startTime: new Date(formData.startTime).toISOString(),
        responsibleSystemUser: user?.profile?.name || user?.profile?.email || 'Unknown User',
        incidentStatus: IncidentStatus.Active,
      };

      await incidentRecordService.createIncidentRecord(request);
      setSuccess('Incident created successfully!');

      setTimeout(() => {
        handleCloseCreateModal();
        loadIncidents();
      }, 1500);
    } catch (err: any) {
      console.error('Failed to create incident:', err);
      console.error('Error response:', err.response);
      console.error('Error response data:', err.response?.data);
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to create incident';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // === EDIT INCIDENT ===
  const handleOpenEditModal = (incident: IncidentRecord) => {
    if (!incident || !incident.id) {
      console.error('Invalid incident object:', incident);
      return;
    }

    if (!incident.incidentType) {
      console.error('Incident has no incidentType:', incident);
      setError('Cannot edit incident: missing incident type');
      return;
    }

    setEditingIncident(incident);
    const incidentTypeId = typeof incident.incidentType === 'string'
      ? incident.incidentType
      : incident.incidentType.id;

    setFormData({
      incidentTypeId,
      severityLevel: incident.severityLevel,
      description: incident.description,
      startTime: new Date(incident.startTime).toISOString().slice(0, 16),
    });
    setShowEditModal(true);
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setEditingIncident(null);
    setError(null);
    setSuccess(null);
  };

  const handleUpdateIncident = async () => {
    if (!editingIncident) return;

    try {
      setLoading(true);
      setError(null);

      const request: UpdateIncidentRecordRequest = {
        incidentType: formData.incidentTypeId,
        severityLevel: formData.severityLevel,
        description: formData.description,
        startTime: new Date(formData.startTime).toISOString(),
      };

      await incidentRecordService.updateIncidentRecord(editingIncident.id, request);
      setSuccess('Incident updated successfully!');

      setTimeout(() => {
        handleCloseEditModal();
        loadIncidents();
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to update incident');
    } finally {
      setLoading(false);
    }
  };

  // === RESOLVE INCIDENT ===
  const handleResolveIncident = async (incidentId: string) => {
    if (!confirm('Mark this incident as resolved?')) return;

    try {
      setLoading(true);
      setError(null);
      await incidentRecordService.resolveIncident(incidentId);
      setSuccess('Incident resolved successfully!');
      setTimeout(() => {
        loadIncidents();
        setSuccess(null);
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to resolve incident');
    } finally {
      setLoading(false);
    }
  };

  // === DELETE INCIDENT ===
  const handleDeleteIncident = async (incidentId: string) => {
    if (!confirm('Are you sure you want to delete this incident?')) return;

    try {
      setLoading(true);
      setError(null);
      await incidentRecordService.softDeleteIncidentRecord(incidentId);
      setSuccess('Incident deleted successfully!');
      setTimeout(() => {
        loadIncidents();
        setSuccess(null);
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to delete incident');
    } finally {
      setLoading(false);
    }
  };

  // === VVE ASSOCIATION ===
  const handleOpenVVEModal = (incident: IncidentRecord) => {
    setAssociatingIncident(incident);
    setSelectedVVEs(incident.vesselVisitExecutions || []);
    setVVEAssociationMode('specific');
    setShowVVEModal(true);
  };

  const handleCloseVVEModal = () => {
    setShowVVEModal(false);
    setAssociatingIncident(null);
    setSelectedVVEs([]);
  };

  const handleVVEToggle = (vveId: string) => {
    setSelectedVVEs(prev =>
      prev.includes(vveId)
        ? prev.filter(id => id !== vveId)
        : [...prev, vveId]
    );
  };

  const handleAssociateVVEs = async () => {
    if (!associatingIncident) return;

    try {
      setLoading(true);
      setError(null);

      let vveIds: string[] = [];

      if (vveAssociationMode === 'all-ongoing') {
        // Get all ongoing VVEs (status = InProgress)
        vveIds = vveList
          .filter(vve => vve.status === 'InProgress')
          .map(vve => vve.id);
      } else if (vveAssociationMode === 'all-upcoming') {
        // Get all upcoming VVEs today (status = Pending, actualArrival today or future)
        const today = new Date().toISOString().split('T')[0];
        vveIds = vveList
          .filter(vve =>
            vve.status === 'Pending' &&
            vve.actualArrival &&
            vve.actualArrival.startsWith(today)
          )
          .map(vve => vve.id);
      } else {
        // Specific selection
        vveIds = selectedVVEs;
      }

      await incidentRecordService.updateIncidentRecord(associatingIncident.id, {
        vesselVisitExecutions: vveIds
      });

      setSuccess('VVEs associated successfully!');
      setTimeout(() => {
        handleCloseVVEModal();
        loadIncidents();
        setSuccess(null);
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to associate VVEs');
    } finally {
      setLoading(false);
    }
  };

  const handleDetachVVE = async (incidentId: string, vveId: string) => {
    if (!confirm('Detach this VVE from the incident?')) return;

    try {
      setLoading(true);
      setError(null);
      await incidentRecordService.detachVVE(incidentId, vveId);
      setSuccess('VVE detached successfully!');
      setTimeout(() => {
        loadIncidents();
        setSuccess(null);
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to detach VVE');
    } finally {
      setLoading(false);
    }
  };

  // === UTILITY FUNCTIONS ===
  const formatDateTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (minutes?: number) => {
    if (!minutes) return 'N/A';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const getIncidentTypeName = (incidentType: IncidentType | string | null | undefined): string => {
    if (!incidentType) {
      return 'N/A';
    }
    if (typeof incidentType === 'string') {
      const type = incidentTypes.find(t => t.id === incidentType);
      return type?.name || incidentType;
    }
    return incidentType?.name || 'N/A';
  };
  const getVVELabel = (vveId: string): string => {
    // First try to get from the ID->VisitId map (OEM MongoDB ID -> .NET Visit ID)
    const visitId = vveIdToVisitIdMap.get(vveId);
    if (visitId) {
      return visitId; // Returns VVE-YYYY-### format
    }

    // Fallback to last 8 chars of ID
    return vveId.substring(vveId.length - 8);
  };

  // Statistics
  const activeIncidents = incidents.filter(i => i.incidentStatus === IncidentStatus.Active);
  const resolvedIncidents = incidents.filter(i => i.incidentStatus === IncidentStatus.Resolved);
  const criticalIncidents = incidents.filter(i => i.severityLevel === SeverityLevel.Critical);

  return (
    <div className="incident-records-page">
      {/* Page Header */}
      <div className="page-header">
        <h1>🚨 Incident Records Management</h1>
        <p className="subtitle">Record and track incidents affecting port operations</p>
      </div>

      {/* Statistics Cards */}
      <div className="stats-cards">
        <div className="stat-card">
          <div className="stat-value">{incidents.length}</div>
          <div className="stat-label">Total Incidents</div>
        </div>
        <div className="stat-card stat-active">
          <div className="stat-value">{activeIncidents.length}</div>
          <div className="stat-label">🔴 Active</div>
        </div>
        <div className="stat-card stat-resolved">
          <div className="stat-value">{resolvedIncidents.length}</div>
          <div className="stat-label">✅ Resolved</div>
        </div>
        <div className="stat-card stat-critical">
          <div className="stat-value">{criticalIncidents.length}</div>
          <div className="stat-label">⚠️ Critical</div>
        </div>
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

      {/* Filters Section */}
      <div className="filters-card">
        <div className="filters-header">
          <h2>🔍 Search Filters</h2>
          <button onClick={handleOpenCreateModal} className="btn btn-primary">
            ➕ Create Incident
          </button>
        </div>

        <div className="filters-grid">
          <div className="filter-group">
            <label>VVE ID</label>
            <select
              value={searchVVEId}
              onChange={(e) => setSearchVVEId(e.target.value)}
              className="select-input"
            >
              <option value="">All VVEs</option>
              {vveList.map(vve => (
                <option key={vve.id} value={vve.id}>
                  {vveIdToVisitIdMap.get(vve.id) || vve.id.substring(vve.id.length - 8)}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Start Date</label>
            <input
              type="date"
              value={searchStartDate}
              onChange={(e) => setSearchStartDate(e.target.value)}
              className="date-input"
            />
          </div>

          <div className="filter-group">
            <label>End Date</label>
            <input
              type="date"
              value={searchEndDate}
              onChange={(e) => setSearchEndDate(e.target.value)}
              className="date-input"
            />
          </div>

          <div className="filter-group">
            <label>Severity</label>
            <select
              value={searchSeverity}
              onChange={(e) => setSearchSeverity(e.target.value as SeverityLevel | '')}
              className="select-input"
            >
              <option value="">All Severities</option>
              <option value={SeverityLevel.Minor}>Minor</option>
              <option value={SeverityLevel.Major}>Major</option>
              <option value={SeverityLevel.Critical}>Critical</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Status</label>
            <select
              value={searchStatus}
              onChange={(e) => setSearchStatus(e.target.value as IncidentStatus | '')}
              className="select-input"
            >
              <option value="">All Statuses</option>
              <option value={IncidentStatus.Active}>Active</option>
              <option value={IncidentStatus.Resolved}>Resolved</option>
            </select>
          </div>

          <div className="filter-actions">
            <button onClick={handleClearFilters} className="btn btn-secondary">
              ❌ Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Incidents Table */}
      <div className="table-card">
        <h2>📋 Incident Records ({incidents.length})</h2>

        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading incidents...</p>
          </div>
        ) : incidents.length === 0 ? (
          <div className="empty-state">
            <p>No incidents found. Create one to get started.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Severity</th>
                  <th>Type</th>
                  <th>Description</th>
                  <th>Start Time</th>
                  <th>End Time</th>
                  <th>Duration</th>
                  <th>Affected VVEs</th>
                  <th>Responsible</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {incidents.map((incident) => {
                  const rowClass = incident.incidentStatus === IncidentStatus.Active
                    ? 'incident-active-row'
                    : incident.incidentStatus === IncidentStatus.Resolved
                      ? 'incident-resolved-row'
                      : '';

                  return (
                    <tr key={incident.id} className={rowClass}>
                      <td>
                        <span className={`status-badge status-${incident.incidentStatus?.toLowerCase() || ''}`}>
                          {incident.incidentStatus === IncidentStatus.Active && '🔴 '}
                          {incident.incidentStatus}
                        </span>
                      </td>
                      <td>
                        <span className={`severity-badge severity-${incident.severityLevel?.toLowerCase() || ''}`}>
                          {incident.severityLevel}
                        </span>
                      </td>
                      <td>{getIncidentTypeName(incident.incidentType)}</td>
                      <td className="description-cell">{incident.description}</td>
                      <td>{formatDateTime(incident.startTime)}</td>
                      <td>{incident.endTime ? formatDateTime(incident.endTime) : '—'}</td>
                      <td>{formatDuration(incident.durationMinutes)}</td>
                      <td>
                        <div className="vve-list">
                          {incident.vesselVisitExecutions && incident.vesselVisitExecutions.length > 0 ? (
                            (incident.vesselVisitExecutions as Array<string | { id: string }>).map((vve: string | { id: string }) => {
                              // VVE pode ser string (ID) ou objeto
                              const vveId = typeof vve === 'string' ? vve : vve.id;
                              return (
                                <span key={vveId} className="vve-badge">
                                  {getVVELabel(vveId)}
                                  <button
                                    className="detach-btn"
                                    onClick={() => handleDetachVVE(incident.id, vveId)}
                                    title="Detach VVE"
                                  >
                                    ×
                                  </button>
                                </span>
                              );
                            })
                          ) : (
                            <span className="text-muted">None</span>
                          )}
                        </div>
                      </td>
                      <td>{incident.responsibleSystemUser}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="btn btn-sm btn-secondary"
                            onClick={() => handleOpenEditModal(incident)}
                            title="Edit Incident"
                          >
                            ✏️
                          </button>
                          <button
                            className="btn btn-sm btn-info"
                            onClick={() => handleOpenVVEModal(incident)}
                            title="Manage VVEs"
                          >
                            🔗
                          </button>
                          {incident.incidentStatus === IncidentStatus.Active && (
                            <button
                              className="btn btn-sm btn-success"
                              onClick={() => handleResolveIncident(incident.id)}
                              title="Resolve Incident"
                            >
                              ✅
                            </button>
                          )}
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDeleteIncident(incident.id)}
                            title="Delete Incident"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE MODAL */}
      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>➕ Create Incident</h2>
              <button className="close-btn" onClick={handleCloseCreateModal}>×</button>
            </div>

            <div className="modal-body">
              {error && <div className="alert alert-error">{error}</div>}
              {success && <div className="alert alert-success">{success}</div>}

              <div className="form-group">
                <label>Incident Type *</label>
                <select
                  value={formData.incidentTypeId}
                  onChange={(e) => setFormData(prev => ({ ...prev, incidentTypeId: e.target.value }))}
                  className="select-input"
                  required
                >
                  <option value="">-- Select Type --</option>
                  {incidentTypes.map(type => (
                    <option key={type.id} value={type.id}>
                      {type.code} - {type.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Severity Level *</label>
                <select
                  value={formData.severityLevel}
                  onChange={(e) => setFormData(prev => ({ ...prev, severityLevel: e.target.value as SeverityLevel }))}
                  className="select-input"
                >
                  <option value={SeverityLevel.Minor}>Minor</option>
                  <option value={SeverityLevel.Major}>Major</option>
                  <option value={SeverityLevel.Critical}>Critical</option>
                </select>
              </div>

              <div className="form-group">
                <label>Description *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the incident..."
                  rows={4}
                  required
                />
              </div>

              <div className="form-group">
                <label>Start Time *</label>
                <input
                  type="datetime-local"
                  value={formData.startTime}
                  onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
                  max={new Date().toISOString().slice(0, 16)}
                  required
                />
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={handleCloseCreateModal}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleCreateIncident}
                disabled={loading || !formData.incidentTypeId || !formData.description.trim()}
              >
                {loading ? '⏳ Creating...' : '✅ Create Incident'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {showEditModal && editingIncident && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>✏️ Edit Incident</h2>
              <button className="close-btn" onClick={handleCloseEditModal}>×</button>
            </div>

            <div className="modal-body">
              {error && <div className="alert alert-error">{error}</div>}
              {success && <div className="alert alert-success">{success}</div>}

              <div className="form-group">
                <label>Incident Type *</label>
                <select
                  value={formData.incidentTypeId}
                  onChange={(e) => setFormData(prev => ({ ...prev, incidentTypeId: e.target.value }))}
                  className="select-input"
                  required
                >
                  <option value="">-- Select Type --</option>
                  {incidentTypes.map(type => (
                    <option key={type.id} value={type.id}>
                      {type.code} - {type.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Severity Level *</label>
                <select
                  value={formData.severityLevel}
                  onChange={(e) => setFormData(prev => ({ ...prev, severityLevel: e.target.value as SeverityLevel }))}
                  className="select-input"
                >
                  <option value={SeverityLevel.Minor}>Minor</option>
                  <option value={SeverityLevel.Major}>Major</option>
                  <option value={SeverityLevel.Critical}>Critical</option>
                </select>
              </div>

              <div className="form-group">
                <label>Description *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the incident..."
                  rows={4}
                  required
                />
              </div>

              <div className="form-group">
                <label>Start Time *</label>
                <input
                  type="datetime-local"
                  value={formData.startTime}
                  onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
                  max={new Date().toISOString().slice(0, 16)}
                  required
                />
              </div>

              {editingIncident.incidentStatus === IncidentStatus.Resolved && (
                <>
                  <div className="form-group">
                    <label>End Time</label>
                    <input
                      type="text"
                      value={editingIncident.endTime ? formatDateTime(editingIncident.endTime) : 'N/A'}
                      disabled
                      className="disabled-input"
                    />
                  </div>
                  <div className="form-group">
                    <label>Duration</label>
                    <input
                      type="text"
                      value={formatDuration(editingIncident.durationMinutes)}
                      disabled
                      className="disabled-input"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={handleCloseEditModal}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleUpdateIncident}
                disabled={loading}
              >
                {loading ? '⏳ Updating...' : '💾 Update Incident'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VVE ASSOCIATION MODAL */}
      {showVVEModal && associatingIncident && (
        <div className="modal-overlay">
          <div className="modal-content modal-large">
            <div className="modal-header">
              <h2>🔗 Manage Affected VVEs</h2>
              <button className="close-btn" onClick={handleCloseVVEModal}>×</button>
            </div>

            <div className="modal-body">
              {error && <div className="alert alert-error">{error}</div>}
              {success && <div className="alert alert-success">{success}</div>}

              <div className="form-section">
                <h3>Association Mode</h3>
                <div className="radio-group">
                  <label className="radio-label">
                    <input
                      type="radio"
                      value="all-ongoing"
                      checked={vveAssociationMode === 'all-ongoing'}
                      onChange={() => setVVEAssociationMode('all-ongoing')}
                    />
                    <span>All Ongoing VVEs (In Progress)</span>
                  </label>
                  <label className="radio-label">
                    <input
                      type="radio"
                      value="specific"
                      checked={vveAssociationMode === 'specific'}
                      onChange={() => setVVEAssociationMode('specific')}
                    />
                    <span>Specific VVEs (Manual Selection)</span>
                  </label>
                  <label className="radio-label">
                    <input
                      type="radio"
                      value="all-upcoming"
                      checked={vveAssociationMode === 'all-upcoming'}
                      onChange={() => setVVEAssociationMode('all-upcoming')}
                    />
                    <span>All Upcoming VVEs Today</span>
                  </label>
                </div>
              </div>

              {vveAssociationMode === 'specific' && (
                <div className="form-section">
                  <h3>Select VVEs</h3>
                  <div className="vve-checkboxes">
                    {vveList.length === 0 ? (
                      <p className="text-muted">No VVEs available</p>
                    ) : (
                      vveList.map(vve => (
                        <label key={vve.id} className="checkbox-label">
                          <input
                            type="checkbox"
                            checked={selectedVVEs.includes(vve.id)}
                            onChange={() => handleVVEToggle(vve.id)}
                          />
                          <span>
                            {getVVELabel(vve.id)} - {vve.status}
                            {vve.actualArrival && ` (Arrived: ${formatDateTime(vve.actualArrival)})`}
                          </span>
                        </label>
                      ))
                    )}
                  </div>
                </div>
              )}

              {vveAssociationMode === 'all-ongoing' && (
                <div className="alert alert-info">
                  ℹ️ This will associate all VVEs currently In Progress ({vveList.filter(v => v.status === 'InProgress').length} VVE(s))
                </div>
              )}

              {vveAssociationMode === 'all-upcoming' && (
                <div className="alert alert-info">
                  ℹ️ This will associate all VVEs pending for today ({vveList.filter(v => v.status === 'Pending' && v.actualArrival?.startsWith(new Date().toISOString().split('T')[0])).length} VVE(s))
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={handleCloseVVEModal}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleAssociateVVEs}
                disabled={loading || (vveAssociationMode === 'specific' && selectedVVEs.length === 0)}
              >
                {loading ? '⏳ Associating...' : '🔗 Associate VVEs'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IncidentRecordsPage;
