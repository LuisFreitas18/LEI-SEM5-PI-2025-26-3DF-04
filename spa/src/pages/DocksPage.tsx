import React, { useState, useEffect } from 'react';
import { dockService } from '@/services/api/dockService';
import { storageAreaService } from '@/services/api/storageAreaService';
import { vesselTypeService } from '@/services/api/vesselTypeService';
import { Dock, CreatingDockDto, SearchDock } from '@/types/dock.types';
import { StorageArea } from '@/types/storageArea.types';
import { VesselType } from '@/types/vesselType.types';
import './DocksPage.css';

const DocksPage: React.FC = () => {
  const [docks, setDocks] = useState<Dock[]>([]);
  const [storageAreas, setStorageAreas] = useState<StorageArea[]>([]);
  const [vesselTypes, setVesselTypes] = useState<VesselType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<SearchDock>({
    name: '',
    location: '',
    vesselTypeName: '',
  });

  const [showForm, setShowForm] = useState(false);
  const [showStorageAreaModal, setShowStorageAreaModal] = useState(false);
  const [showVesselTypeModal, setShowVesselTypeModal] = useState(false);
  const [editingDock, setEditingDock] = useState<Dock | null>(null);
  const [formData, setFormData] = useState<CreatingDockDto>({
    dockName: '',
    dockLocation: '',
    length: 0,
    depth: 0,
    maxDraft: 0,
    storageAreas: [],
    vesselTypes: [],
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Temporary selections for modals
  const [tempSelectedStorageAreas, setTempSelectedStorageAreas] = useState<string[]>([]);
  const [tempSelectedVesselTypes, setTempSelectedVesselTypes] = useState<string[]>([]);

  useEffect(() => {
    fetchDocks();
    fetchStorageAreas();
    fetchVesselTypes();
  }, []);

  const fetchDocks = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await dockService.getAllDocks();
      setDocks(data || []);
    } catch (err: any) {
      console.error('Error fetching docks:', err);
      setError(err.message || 'Failed to fetch docks');
      setDocks([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStorageAreas = async () => {
    try {
      const data = await storageAreaService.getAllStorageAreas();
      setStorageAreas(data || []);
    } catch (err: any) {
      console.error('Error fetching storage areas:', err);
    }
  };

  const fetchVesselTypes = async () => {
    try {
      const data = await vesselTypeService.getAllVesselTypes();
      setVesselTypes(data || []);
    } catch (err: any) {
      console.error('Error fetching vessel types:', err);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await dockService.getAllDocks(filters);
      setDocks(data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to search docks');
      setDocks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearFilters = () => {
    setFilters({ name: '', location: '', vesselTypeName: '' });
    fetchDocks();
  };

  const handleCreateNew = () => {
    setEditingDock(null);
    setFormData({
      dockName: '',
      dockLocation: '',
      length: 0,
      depth: 0,
      maxDraft: 0,
      storageAreas: [],
      vesselTypes: [],
    });
    setShowForm(true);
    setFormError(null);
  };

  const handleEdit = (dock: Dock) => {
    setEditingDock(dock);
    setFormData({
      dockName: dock.dockName,
      dockLocation: dock.dockLocation,
      length: dock.length,
      depth: dock.depth,
      maxDraft: dock.maxDraft,
      storageAreas: dock.storageAreas || [],
      vesselTypes: dock.vesselTypes || [],
    });
    setShowForm(true);
    setFormError(null);
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingDock(null);
    setFormError(null);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);

    try {
      if (editingDock) {
        const updateData: Dock = {
          ...editingDock,
          dockName: formData.dockName,
          dockLocation: formData.dockLocation,
          length: formData.length,
          depth: formData.depth,
          maxDraft: formData.maxDraft,
          storageAreas: formData.storageAreas || [],
          vesselTypes: formData.vesselTypes || [],
        };
        await dockService.updateDock(editingDock.id, updateData);
        alert('Dock updated successfully!');
      } else {
        await dockService.createDock(formData);
        alert('Dock created successfully!');
      }
      
      await fetchDocks();
      setShowForm(false);
      setEditingDock(null);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to save dock';
      setFormError(errorMsg);
      console.error('Error saving dock:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete dock "${name}"?`)) {
      return;
    }

    try {
      await dockService.deleteDock(id);
      alert('Dock deleted successfully!');
      await fetchDocks();
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to delete dock';
      alert(errorMsg);
      console.error('Error deleting dock:', err);
    }
  };

  const getStorageAreaName = (id: string) => {
    const area = storageAreas.find(sa => sa.id === id);
    return area?.areaId || id;
  };

  const getVesselTypeName = (id: string) => {
    const type = vesselTypes.find(vt => vt.id === id);
    return type?.vesselTypeName || id;
  };

  // Storage Area Modal Handlers
  const handleOpenStorageAreaModal = () => {
    setTempSelectedStorageAreas([...(formData.storageAreas || [])]);
    setShowStorageAreaModal(true);
  };

  const handleStorageAreaToggle = (areaId: string) => {
    setTempSelectedStorageAreas(prev => {
      const isSelected = prev.includes(areaId);
      return isSelected
        ? prev.filter(id => id !== areaId)
        : [...prev, areaId];
    });
  };

  const handleConfirmStorageAreas = () => {
    setFormData(prev => ({
      ...prev,
      storageAreas: [...tempSelectedStorageAreas]
    }));
    setShowStorageAreaModal(false);
  };

  const handleCancelStorageAreaModal = () => {
    setShowStorageAreaModal(false);
  };

  // Vessel Type Modal Handlers
  const handleOpenVesselTypeModal = () => {
    setTempSelectedVesselTypes([...(formData.vesselTypes || [])]);
    setShowVesselTypeModal(true);
  };

  const handleVesselTypeToggle = (typeId: string) => {
    setTempSelectedVesselTypes(prev => {
      const isSelected = prev.includes(typeId);
      return isSelected
        ? prev.filter(id => id !== typeId)
        : [...prev, typeId];
    });
  };

  const handleConfirmVesselTypes = () => {
    setFormData(prev => ({
      ...prev,
      vesselTypes: [...tempSelectedVesselTypes]
    }));
    setShowVesselTypeModal(false);
  };

  const handleCancelVesselTypeModal = () => {
    setShowVesselTypeModal(false);
  };

  if (loading) {
    return (
      <div className="docks-page">
        <div className="loading">Loading docks...</div>
      </div>
    );
  }

  return (
    <div className="docks-page">
      <div className="page-header">
        <h1>🏗️ Docks Management</h1>
      </div>

      {showForm && (
        <div className="form-section">
          <h2>{editingDock ? 'Edit Dock' : 'Create New Dock'}</h2>
          <form onSubmit={handleSubmitForm}>
            <div className="form-grid">
              <div className="form-group">
                <label>Dock Name *</label>
                <input
                  type="text"
                  value={formData.dockName}
                  onChange={(e) => setFormData({ ...formData, dockName: e.target.value })}
                  required
                  placeholder="Enter dock name..."
                />
              </div>

              <div className="form-group">
                <label>Location *</label>
                <input
                  type="text"
                  value={formData.dockLocation}
                  onChange={(e) => setFormData({ ...formData, dockLocation: e.target.value })}
                  required
                  placeholder="Enter location..."
                />
              </div>

              <div className="form-group">
                <label>Length (m) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.length}
                  onChange={(e) => setFormData({ ...formData, length: parseFloat(e.target.value) })}
                  required
                  min="0"
                />
                <small className="helper-text">Dock length in meters</small>
              </div>

              <div className="form-group">
                <label>Depth (m) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.depth}
                  onChange={(e) => setFormData({ ...formData, depth: parseFloat(e.target.value) })}
                  required
                  min="0"
                />
                <small className="helper-text">Water depth in meters</small>
              </div>

              <div className="form-group">
                <label>Max Draft (m) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.maxDraft}
                  onChange={(e) => setFormData({ ...formData, maxDraft: parseFloat(e.target.value) })}
                  required
                  min="0"
                />
                <small className="helper-text">Maximum vessel draft allowed</small>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>Storage Areas</label>
                <div className="selection-display">
                  <input
                    type="text"
                    value={
                      formData.storageAreas && formData.storageAreas.length > 0
                        ? `${formData.storageAreas.length} storage area(s) selected`
                        : 'No storage areas assigned'
                    }
                    readOnly
                    className="selection-input"
                  />
                  <button
                    type="button"
                    className="btn btn-select"
                    onClick={handleOpenStorageAreaModal}
                  >
                    Select Storage Areas
                  </button>
                </div>
                <small className="helper-text">Select associated storage areas</small>
              </div>

              <div className="form-group">
                <label>Vessel Types</label>
                <div className="selection-display">
                  <input
                    type="text"
                    value={
                      formData.vesselTypes && formData.vesselTypes.length > 0
                        ? `${formData.vesselTypes.length} vessel type(s) selected`
                        : 'No vessel types assigned'
                    }
                    readOnly
                    className="selection-input"
                  />
                  <button
                    type="button"
                    className="btn btn-select"
                    onClick={handleOpenVesselTypeModal}
                  >
                    Select Vessel Types
                  </button>
                </div>
                <small className="helper-text">Select compatible vessel types</small>
              </div>
            </div>

            {formError && (
              <div className="error-message">
                {formError}
              </div>
            )}

            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={handleCancelForm}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : (editingDock ? 'Update Dock' : 'Create Dock')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Storage Area Selection Modal */}
      {showStorageAreaModal && (
        <div className="modal-overlay" onClick={handleCancelStorageAreaModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Select Storage Areas</h3>
            <div className="modal-list">
              {storageAreas.length === 0 ? (
                <p className="no-data-modal">No storage areas available</p>
              ) : (
                storageAreas.map(area => (
                  <label key={area.id} className="modal-checkbox-label">
                    <input
                      type="checkbox"
                      checked={tempSelectedStorageAreas.includes(area.id)}
                      onChange={() => handleStorageAreaToggle(area.id)}
                    />
                    <span>{area.areaId}</span>
                  </label>
                ))
              )}
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={handleCancelStorageAreaModal}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleConfirmStorageAreas}>
                Confirm Selection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Vessel Type Selection Modal */}
      {showVesselTypeModal && (
        <div className="modal-overlay" onClick={handleCancelVesselTypeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Select Vessel Types</h3>
            <div className="modal-list">
              {vesselTypes.length === 0 ? (
                <p className="no-data-modal">No vessel types available</p>
              ) : (
                vesselTypes.map(type => (
                  <label key={type.id} className="modal-checkbox-label">
                    <input
                      type="checkbox"
                      checked={tempSelectedVesselTypes.includes(type.id)}
                      onChange={() => handleVesselTypeToggle(type.id)}
                    />
                    <span>{type.vesselTypeName}</span>
                  </label>
                ))
              )}
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={handleCancelVesselTypeModal}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleConfirmVesselTypes}>
                Confirm Selection
              </button>
            </div>
          </div>
        </div>
      )}

      {!showForm && (
        <div className="search-section">
          <div className="search-section-header">
            <h3>Search Docks</h3>
            <button className="btn-primary" onClick={handleCreateNew}>
              + Create New Dock
            </button>
          </div>
          
          <div className="search-filters">
            <div className="filter-group">
              <label htmlFor="search-name">Name</label>
              <input
                type="text"
                id="search-name"
                placeholder="Search by name..."
                value={filters.name || ''}
                onChange={(e) => setFilters({ ...filters, name: e.target.value })}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            
            <div className="filter-group">
              <label htmlFor="search-location">Location</label>
              <input
                type="text"
                id="search-location"
                placeholder="Search by location..."
                value={filters.location || ''}
                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            
            <div className="filter-group">
              <label htmlFor="search-vessel-type">Vessel Type</label>
              <input
                type="text"
                id="search-vessel-type"
                placeholder="Search by vessel type..."
                value={filters.vesselTypeName || ''}
                onChange={(e) => setFilters({ ...filters, vesselTypeName: e.target.value })}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
          </div>

          <div className="search-actions">
            <button className="btn-search" onClick={handleSearch}>
              Search
            </button>
            <button className="btn-clear" onClick={handleClearFilters}>
              Clear
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="error-banner">
          <strong>Error:</strong> {error}
        </div>
      )}

      <div className="table-container">
        <table className="docks-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Location</th>
              <th>Length (m)</th>
              <th>Depth (m)</th>
              <th>Max Draft (m)</th>
              <th>Storage Areas</th>
              <th>Vessel Types</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {docks.length === 0 ? (
              <tr>
                <td colSpan={8} className="no-data">
                  No docks found. Create your first dock!
                </td>
              </tr>
            ) : (
              docks.map((dock) => (
                <tr key={dock.id}>
                  <td className="dock-name">{dock.dockName}</td>
                  <td>{dock.dockLocation}</td>
                  <td>{dock.length.toFixed(2)}</td>
                  <td>{dock.depth.toFixed(2)}</td>
                  <td>{dock.maxDraft.toFixed(2)}</td>
                  <td>
                    {dock.storageAreas && dock.storageAreas.length > 0 ? (
                      <div className="tags-container">
                        {dock.storageAreas.map(areaId => (
                          <span key={areaId} className="tag tag-storage">
                            {getStorageAreaName(areaId)}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="no-data-inline">No storage areas assigned</span>
                    )}
                  </td>
                  <td>
                    {dock.vesselTypes && dock.vesselTypes.length > 0 ? (
                      <div className="tags-container">
                        {dock.vesselTypes.map(typeId => (
                          <span key={typeId} className="tag tag-vessel">
                            {getVesselTypeName(typeId)}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="no-data-inline">No vessel types assigned</span>
                    )}
                  </td>
                  <td>
                    <div className="actions">
                      <button className="btn-small btn-edit" onClick={() => handleEdit(dock)}>
                        Edit
                      </button>
                      <button className="btn-small btn-delete" onClick={() => handleDelete(dock.id, dock.dockName)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="summary">
        Total: <strong>{docks.length}</strong> dock(s)
      </div>
    </div>
  );
};

export default DocksPage;