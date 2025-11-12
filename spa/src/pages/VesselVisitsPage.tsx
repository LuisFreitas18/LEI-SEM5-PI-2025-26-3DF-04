import { useState, useEffect } from 'react';
import { vesselVisitService } from '@/services';
import { VesselVisit, CreatingVesselVisitDto, VisitStatusEnum, Vessel, Dock, StaffMember, Resource } from '@/types/vesselVisit.types';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import './VesselVisitsPage.css';

/**
 * VesselVisits Page
 * Displays and manages vessel visits
 * Role-based permissions:
 * - ShippingAgentRepresentative: Create, Edit (InProgress only), Cancel
 * - PortAuthorityOfficer: Approve, Reject
 * - Administrator: Full access
 */

const VesselVisitsPage = () => {
  const { t } = useTranslation();
  const { hasRole, user } = useAuth();

  // 🔥 Permissões baseadas na role
  const isPortOfficer = hasRole('PortAuthorityOfficer');
  const isShippingAgent = hasRole('ShippingAgentRepresentative');
  const isAdmin = hasRole('Administrator');

  const canCreate = isShippingAgent || isAdmin;
  const canEdit = isShippingAgent || isAdmin;
  const canApprove = isPortOfficer || isAdmin;
  const canReject = isPortOfficer || isAdmin;
  const canDelete = isShippingAgent || isAdmin;

  // State management
  const [vesselVisits, setVesselVisits] = useState<VesselVisit[]>([]);
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [docks, setDocks] = useState<Dock[]>([]);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingVisit, setEditingVisit] = useState<VesselVisit | null>(null);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [showResourcesModal, setShowResourcesModal] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<VesselVisit | null>(null);
  const [selectedDock, setSelectedDock] = useState<string>('');
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [searchFilters, setSearchFilters] = useState({
    visitId: '',
    vessel: '',
    status: ''
  });

  const [formData, setFormData] = useState<CreatingVesselVisitDto>({
    visitId: '',
    eta: new Date(),
    etd: new Date(),
    cargoManifestLoading: [],
    cargoManifestUnloading: [],
    vesselId: '',
    staffMemberIds: [],
    resourceIds: [],
    shippingAgentRepresentativeId: user?.profile?.sub || ''
  });

  useEffect(() => {
    loadVesselVisits();
    loadVessels();
    loadDocks();
    loadStaffMembers();
    loadResources();
  }, []);

  // 🔄 Load functions
  const loadVesselVisits = async (filters?: any) => {
    try {
      setLoading(true);
      setError(null);
      const data = await vesselVisitService.getAllVesselVisits(filters);
      setVesselVisits(data);
      console.log('Loaded vessel visits:', data);
    } catch (err: any) {
      setError('Failed to load vessel visits');
      console.error('Error loading vessel visits:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadVessels = async () => {
    try {
      const data = await vesselVisitService.getAllVessels();
      setVessels(data);
    } catch (err) {
      console.error('Error loading vessels:', err);
    }
  };

  const loadDocks = async () => {
    try {
      const data = await vesselVisitService.getAllDocks();
      setDocks(data);
    } catch (err) {
      console.error('Error loading docks:', err);
    }
  };

  const loadStaffMembers = async () => {
    try {
      const data = await vesselVisitService.getAllStaffMembers();
      setStaffMembers(data);
    } catch (err) {
      console.error('Error loading staff members:', err);
    }
  };

  const loadResources = async () => {
    try {
      const data = await vesselVisitService.getAllResources();
      setResources(data);
    } catch (err) {
      console.error('Error loading resources:', err);
    }
  };

  // 🔍 Search & Filter
  const handleSearch = () => {
    const filters: any = {};
    if (searchFilters.visitId.trim()) filters.visitId = searchFilters.visitId.trim();
    if (searchFilters.vessel.trim()) filters.vessel = searchFilters.vessel.trim();
    if (searchFilters.status.trim()) filters.status = searchFilters.status.trim();

    if (Object.keys(filters).length === 0) {
      loadVesselVisits();
    } else {
      loadVesselVisits(filters);
    }
  };

  const handleClearSearch = () => {
    setSearchFilters({ visitId: '', vessel: '', status: '' });
    loadVesselVisits();
  };

  const handleFilterChange = (field: string, value: string) => {
    setSearchFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // 📝 Form handlers
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    try {
      if (editingVisit) {
        await vesselVisitService.updateVesselVisit(editingVisit.id, formData);
        setSuccessMessage(`Vessel visit "${formData.visitId}" updated successfully!`);
      } else {
        await vesselVisitService.createVesselVisit(formData);
        setSuccessMessage(`Vessel visit "${formData.visitId}" created successfully!`);
      }

      setShowForm(false);
      setEditingVisit(null);
      resetForm();
      await loadVesselVisits();
    } catch (err: any) {
      const errorMessage = err.response?.data?.Message || err.response?.data?.message ||
        err.message || `Failed to ${editingVisit ? 'update' : 'create'} vessel visit.`;
      setError(errorMessage);
    }
  };

  const handleEdit = (visit: VesselVisit) => {
    if (!canEdit || visit.visitStatus !== VisitStatusEnum.InProgress) return;

    setEditingVisit(visit);
    setFormData({
      visitId: visit.visitId,
      eta: visit.eta,
      etd: visit.etd,
      cargoManifestLoading: visit.cargoManifestLoading || [],
      cargoManifestUnloading: visit.cargoManifestUnloading || [],
      vesselId: visit.vessel?.id || '',
      staffMemberIds: visit.staffMembers?.map(s => s.id) || [],
      resourceIds: visit.resources?.map(r => r.id) || [],
      shippingAgentRepresentativeId: visit.shippingAgentRepresentative?.id || ''
    });
    setShowForm(true);
    setError(null);
  };

  const handleApprove = (visit: VesselVisit) => {
    if (!canApprove || visit.visitStatus !== VisitStatusEnum.InProgress) return;

    setSelectedVisit(visit);

    if (!selectedDock) {
      setSelectedDock('');
    }
    setShowApproveModal(true);
  };

  const confirmApprove = async () => {
    console.log('🔍 Debugging approval:', {
      selectedVisit: selectedVisit?.visitId,
      selectedDock: selectedDock,
      selectedDockType: typeof selectedDock
    });

    if (!selectedVisit) {
      setError('No visit selected');
      return;
    }

    if (!selectedDock || selectedDock.trim() === '') {
      setError('Please select a dock');
      return;
    }

    try {
      const approvalData = {
        dockId: selectedDock.trim(),
        officerId: user?.profile?.sub || ''
      };

      console.log('📤 Sending approval data:', approvalData);

      await vesselVisitService.approveVesselVisit(selectedVisit.id, approvalData);
      setSuccessMessage(`Vessel visit "${selectedVisit.visitId}" approved successfully!`);

      setShowApproveModal(false);
      setSelectedVisit(null);
      setSelectedDock('');
      await loadVesselVisits();
    } catch (err: any) {
      console.error('❌ Approval error:', err);
      setError(err.response?.data?.Message || 'Failed to approve vessel visit');
    }
  };

  const handleReject = (visit: VesselVisit) => {
    if (!canReject || visit.visitStatus !== VisitStatusEnum.InProgress) return;

    setSelectedVisit(visit);
    setRejectionReason('');
    setShowRejectModal(true);
  };

  const confirmReject = async () => {
    if (!selectedVisit || !rejectionReason.trim()) {
      setError('Please provide a rejection reason');
      return;
    }

    try {
      await vesselVisitService.rejectVesselVisit(selectedVisit.id, {
        rejectionReason: rejectionReason,
        officerId: user?.profile?.sub || ''
      });
      setSuccessMessage(`Vessel visit "${selectedVisit.visitId}" rejected.`);
      setShowRejectModal(false);
      setSelectedVisit(null);
      setRejectionReason('');
      await loadVesselVisits();
    } catch (err: any) {
      setError(err.response?.data?.Message || 'Failed to reject vessel visit');
    }
  };

  const handleDelete = async (visit: VesselVisit) => {
    if (!canDelete) return;

    if (!window.confirm(`Are you sure you want to cancel vessel visit "${visit.visitId}"?`)) {
      return;
    }

    try {
      await vesselVisitService.softDeleteVesselVisit(visit.id);
      setSuccessMessage(`Vessel visit "${visit.visitId}" cancelled successfully!`);
      await loadVesselVisits();
    } catch (err: any) {
      setError(err.response?.data?.Message || 'Failed to cancel vessel visit');
    }
  };

  const resetForm = () => {
    setFormData({
      visitId: '',
      eta: new Date(),
      etd: new Date(),
      cargoManifestLoading: [],
      cargoManifestUnloading: [],
      vesselId: '',
      staffMemberIds: [],
      resourceIds: [],
      shippingAgentRepresentativeId: user?.profile?.sub || ''
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingVisit(null);
    resetForm();
    setError(null);
    setSuccessMessage(null);
  };

  // 🎨 Helper functions
  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadgeClass = (status: VisitStatusEnum) => {
    switch (status) {
      case VisitStatusEnum.Approved: return 'status-approved';
      case VisitStatusEnum.Rejected: return 'status-rejected';
      case VisitStatusEnum.InProgress: return 'status-inprogress';
      default: return '';
    }
  };

  const handleStaffToggle = (staffId: string) => {
    setFormData(prev => {
      const currentStaffIds = prev.staffMemberIds || [];
      const isSelected = currentStaffIds.includes(staffId);

      if (isSelected) {
        return {
          ...prev,
          staffMemberIds: currentStaffIds.filter(id => id !== staffId)
        };
      } else {
        return {
          ...prev,
          staffMemberIds: [...currentStaffIds, staffId]
        };
      }
    });
  };

  const handleResourceToggle = (resourceId: string) => {
    setFormData(prev => {
      const currentResourceIds = prev.resourceIds || [];
      const isSelected = currentResourceIds.includes(resourceId);

      if (isSelected) {
        return {
          ...prev,
          resourceIds: currentResourceIds.filter(id => id !== resourceId)
        };
      } else {
        return {
          ...prev,
          resourceIds: [...currentResourceIds, resourceId]
        };
      }
    });
  };

  if (loading) {
    return <div className="loading">Loading vessel visits...</div>;
  }

  return (
    <div className="vessel-visits-page">
      <div className="page-header">
        <h1>📅 Vessel Visits Management</h1>
      </div>

      {error && <div className="error-message">{error}</div>}
      {successMessage && <div className="success-message">{successMessage}</div>}

      {/* 🔍 Search Section */}
      <div className="vessel-visits-header">
        <div className="search-section">
          <div className="search-section-header">
            <h3>Search Vessel Visits</h3>
            {canCreate && !showForm && (
              <button className="btn-primary" onClick={() => setShowForm(true)}>
                + New Vessel Visit
              </button>
            )}
          </div>

          <div className="search-filters">
            <div className="filter-group">
              <label htmlFor="search-visitId">Visit ID</label>
              <input
                type="text"
                id="search-visitId"
                placeholder="Search by Visit ID..."
                value={searchFilters.visitId}
                onChange={(e) => handleFilterChange('visitId', e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>

            <div className="filter-group">
              <label htmlFor="search-vessel">Vessel</label>
              <input
                type="text"
                id="search-vessel"
                placeholder="Search by vessel name..."
                value={searchFilters.vessel}
                onChange={(e) => handleFilterChange('vessel', e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>

            <div className="filter-group">
              <label htmlFor="search-status">Status</label>
              <select
                id="search-status"
                value={searchFilters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <option value="">All Status</option>
                <option value="InProgress">In Progress</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className="search-actions">
            <button className="btn-search" onClick={handleSearch}>
              Search
            </button>
            {(searchFilters.visitId || searchFilters.vessel || searchFilters.status) && (
              <button className="btn-clear" onClick={handleClearSearch}>
                Clear All
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 📝 Form Section */}
      {showForm && (
        <div className="vessel-visit-form-container">
          <h2 style={{ color: '#00c3ff' }}>
            {editingVisit ? 'Edit Vessel Visit' : 'New Vessel Visit'}
          </h2>
          <form onSubmit={handleSubmit} className="vessel-visit-form">

            {/* Top Row: Visit ID, ETA, ETD */}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="visitId">Visit ID *</label>
                <input
                  type="text"
                  id="visitId"
                  name="visitId"
                  value={formData.visitId}
                  onChange={handleInputChange}
                  required
                  disabled={!!editingVisit}
                  placeholder="e.g., VV-2024-001"
                  maxLength={50}
                />
                <small className="field-hint">Unique identifier for the vessel visit</small>
              </div>

              <div className="form-group">
                <label htmlFor="eta">Estimated Time of Arrival (ETA) *</label>
                <input
                  type="datetime-local"
                  id="eta"
                  name="eta"
                  value={formData.eta ? new Date(formData.eta).toISOString().slice(0, 16) : ''}
                  onChange={handleInputChange}
                  required
                />
                <small className="field-hint">Expected arrival date and time</small>
              </div>

              <div className="form-group">
                <label htmlFor="etd">Estimated Time of Departure (ETD) *</label>
                <input
                  type="datetime-local"
                  id="etd"
                  name="etd"
                  value={formData.etd ? new Date(formData.etd).toISOString().slice(0, 16) : ''}
                  onChange={handleInputChange}
                  required
                />
                <small className="field-hint">Expected departure date and time</small>
              </div>
            </div>

            {/* Middle Row: Vessel, Staff, Resources */}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="vesselId">Vessel *</label>
                <select
                  id="vesselId"
                  name="vesselId"
                  value={formData.vesselId}
                  onChange={handleSelectChange}
                  required
                  disabled={!!editingVisit}
                >
                  <option value="">Select Vessel</option>
                  {vessels.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.vesselName} ({v.imoNumber})
                    </option>
                  ))}
                </select>
                <small className="field-hint">Select the vessel for this visit</small>
              </div>

              <div className="form-group">
                <label htmlFor="staff">Staff Members</label>
                <div className="list-input-container">
                  <div className="list-display">
                    <span className={!formData.staffMemberIds || formData.staffMemberIds.length === 0 ? 'placeholder-text' : 'count-text'}>
                      {!formData.staffMemberIds || formData.staffMemberIds.length === 0
                        ? 'No staff assigned'
                        : `${formData.staffMemberIds.length} staff member(s) selected`
                      }
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn-small"
                    onClick={() => setShowStaffModal(true)}
                  >
                    Select Staff
                  </button>
                </div>
                <small className="field-hint">Assign staff members to this visit</small>
              </div>

              <div className="form-group">
                <label htmlFor="resources">Resources</label>
                <div className="list-input-container">
                  <div className="list-display">
                    <span className={!formData.resourceIds || formData.resourceIds.length === 0 ? 'placeholder-text' : 'count-text'}>
                      {!formData.resourceIds || formData.resourceIds.length === 0
                        ? 'No resources assigned'
                        : `${formData.resourceIds.length} resource(s) selected`
                      }
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn-small"
                    onClick={() => setShowResourcesModal(true)}
                  >
                    Select Resources
                  </button>
                </div>
                <small className="field-hint">Assign resources to this visit</small>
              </div>
            </div>

            {/* Form Actions */}
            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {editingVisit ? 'Update' : 'Create'} Vessel Visit
              </button>
              <button type="button" className="btn-secondary" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 📊 Table Section */}
      {vesselVisits.length === 0 ? (
        <div className="empty-state">
          <p>No vessel visits found. {canCreate && 'Create your first vessel visit!'}</p>
        </div>
      ) : (
        <div className="vessel-visits-table">
          <table>
            <thead>
              <tr>
                <th>Visit ID</th>
                <th>Vessel</th>
                <th>ETA</th>
                <th>ETD</th>
                <th>Status</th>
                <th>Dock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {vesselVisits.map((visit) => (
                <tr key={visit.id}>
                  <td><strong>{visit.visitId}</strong></td>
                  <td>{visit.vessel?.vesselName || 'N/A'}</td>
                  <td>{formatDate(visit.eta)}</td>
                  <td>{formatDate(visit.etd)}</td>
                  <td>
                    <span className={`status-badge ${getStatusBadgeClass(visit.visitStatus)}`}>
                      {visit.visitStatus}
                    </span>
                  </td>
                  <td>{visit.dock?.dockName || '-'}</td>
                  <td className="actions">
                    {/* Edit - Shipping Agent only, InProgress only */}
                    <button
                      className={`btn-small ${!canEdit || visit.visitStatus !== VisitStatusEnum.InProgress ? 'btn-disabled' : ''}`}
                      onClick={() => handleEdit(visit)}
                      disabled={!canEdit || visit.visitStatus !== VisitStatusEnum.InProgress}
                      title={!canEdit ? 'No permission' : visit.visitStatus !== VisitStatusEnum.InProgress ? 'Can only edit InProgress visits' : 'Edit visit'}
                    >
                      Edit
                    </button>

                    {/* Approve - Port Officer only, InProgress only */}
                    <button
                      className={`btn-small btn-approve ${!canApprove || visit.visitStatus !== VisitStatusEnum.InProgress ? 'btn-disabled' : ''}`}
                      onClick={() => handleApprove(visit)}
                      disabled={!canApprove || visit.visitStatus !== VisitStatusEnum.InProgress}
                      title={!canApprove ? 'No permission' : visit.visitStatus !== VisitStatusEnum.InProgress ? 'Can only approve InProgress visits' : 'Approve visit'}
                    >
                      ✅ Approve
                    </button>

                    {/* Reject - Port Officer only, InProgress only */}
                    <button
                      className={`btn-small btn-reject ${!canReject || visit.visitStatus !== VisitStatusEnum.InProgress ? 'btn-disabled' : ''}`}
                      onClick={() => handleReject(visit)}
                      disabled={!canReject || visit.visitStatus !== VisitStatusEnum.InProgress}
                      title={!canReject ? 'No permission' : visit.visitStatus !== VisitStatusEnum.InProgress ? 'Can only reject InProgress visits' : 'Reject visit'}
                    >
                      ❌ Reject
                    </button>

                    {/* Delete - Shipping Agent only */}
                    <button
                      className={`btn-small btn-danger ${!canDelete ? 'btn-disabled' : ''}`}
                      onClick={() => handleDelete(visit)}
                      disabled={!canDelete}
                      title={!canDelete ? 'No permission' : 'Cancel visit'}
                    >
                      Cancel
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Staff Modal */}
      {showStaffModal && (
        <div className="modal-overlay" onClick={() => setShowStaffModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Select Staff Members</h3>

            {staffMembers.length === 0 ? (
              <p className="empty-list">No staff members available</p>
            ) : (
              <div className="checkbox-list">
                {staffMembers.map((staff) => (
                  <label key={staff.id} className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={formData.staffMemberIds?.includes(staff.id) || false}
                      onChange={() => handleStaffToggle(staff.id)}
                    />
                    <div className="checkbox-content">
                      <strong>👷 {staff.shortName}</strong>
                      <p>{staff.email} • {staff.phone}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}

            <div className="modal-summary">
              <strong>Selected Staff: {formData.staffMemberIds?.length || 0}</strong>
            </div>

            <div className="modal-actions">
              <button className="btn-primary" onClick={() => setShowStaffModal(false)}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resources Modal */}
      {showResourcesModal && (
        <div className="modal-overlay" onClick={() => setShowResourcesModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Select Resources</h3>

            {resources.length === 0 ? (
              <p className="empty-list">No resources available</p>
            ) : (
              <div className="checkbox-list">
                {resources.map((resource) => (
                  <label key={resource.id} className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={formData.resourceIds?.includes(resource.id) || false}
                      onChange={() => handleResourceToggle(resource.id)}
                    />
                    <div className="checkbox-content">
                      <strong>🔧 {resource.code}</strong>
                      <p>{resource.description} • Status: {resource.status}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}

            <div className="modal-summary">
              <strong>Selected Resources: {formData.resourceIds?.length || 0}</strong>
            </div>

            <div className="modal-actions">
              <button className="btn-primary" onClick={() => setShowResourcesModal(false)}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Approve Modal */}
      {showApproveModal && (
        <div className="modal-overlay" onClick={() => setShowApproveModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>✅ Approve Vessel Visit</h3>
            <p><strong>Visit ID:</strong> {selectedVisit?.visitId}</p>
            <p><strong>Vessel:</strong> {selectedVisit?.vessel?.vesselName}</p>

            <div className="form-group">
              <label htmlFor="approvalDock">Assign Dock *</label>
              <select
                id="approvalDock"
                value={selectedDock}
                onChange={(e) => setSelectedDock(e.target.value)}
                required
              >
                <option value="">Select a dock</option>
                {docks.map(dock => (
                  <option key={dock.id} value={dock.id}>
                    {dock.dockName} - {dock.docklocation} ({dock.length}m × {dock.depth}m)
                  </option>
                ))}
              </select>
            </div>

            <div className="modal-actions">
              <button className="btn-primary" onClick={confirmApprove}>
                Confirm Approval
              </button>
              <button className="btn-secondary" onClick={() => setShowApproveModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="modal-overlay" onClick={() => setShowRejectModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>❌ Reject Vessel Visit</h3>
            <p><strong>Visit ID:</strong> {selectedVisit?.visitId}</p>
            <p><strong>Vessel:</strong> {selectedVisit?.vessel?.vesselName}</p>

            <div className="form-group">
              <label htmlFor="rejectionReason">Rejection Reason *</label>
              <textarea
                id="rejectionReason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Explain why this visit is being rejected..."
                rows={5}
                required
              />
            </div>

            <div className="modal-actions">
              <button className="btn-danger" onClick={confirmReject}>
                Confirm Rejection
              </button>
              <button className="btn-secondary" onClick={() => setShowRejectModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="summary">
        Total Vessel Visits: {vesselVisits.length}
      </div>
    </div>
  );
};

export default VesselVisitsPage;
