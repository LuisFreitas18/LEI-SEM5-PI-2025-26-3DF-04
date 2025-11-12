import React, { useState, useEffect } from 'react';
import { vesselTypeService } from '@/services/api/vesselTypeService';
import { VesselType, VesselTypeFilters, VesselTypeFormData, CreatingVesselTypeDto } from '@/types/vesselType.types';
import './VesselTypesPage.css';

const VesselTypesPage: React.FC = () => {
  
  const [vesselTypes, setVesselTypes] = useState<VesselType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  
  const [filters, setFilters] = useState<VesselTypeFilters>({
    vesselTypeName: '',
    vesselTypeDescription: '',
  });

  const [showForm, setShowForm] = useState(false);
  const [editingVesselType, setEditingVesselType] = useState<VesselType | null>(null);
  const [formData, setFormData] = useState<VesselTypeFormData>({
    vesselTypeName: '',
    vesselTypeDescription: '',
    vesselCapacityTEU: '',
    maxRows: '',
    maxBays: '',
    maxTiers: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchVesselTypes();
  }, []);

  const fetchVesselTypes = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await vesselTypeService.getAllVesselTypes();
      setVesselTypes(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch vessel types');
      console.error('Error fetching vessel types:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await vesselTypeService.getAllVesselTypes(filters);
      setVesselTypes(data);
    } catch (err: any) {
      setError(err.message || 'Failed to search vessel types');
    } finally {
      setLoading(false);
    }
  };

  const handleClearFilters = () => {
    setFilters({ vesselTypeName: '', vesselTypeDescription: '' });
    fetchVesselTypes();
  };

  const handleCreateNew = () => {
    setEditingVesselType(null);
    setFormData({
      vesselTypeName: '',
      vesselTypeDescription: '',
      vesselCapacityTEU: '',
      maxRows: '',
      maxBays: '',
      maxTiers: '',
    });
    setShowForm(true);
    setFormError(null);
  };

  const handleEdit = (vesselType: VesselType) => {
    setEditingVesselType(vesselType);
    setFormData({
      vesselTypeName: vesselType.vesselTypeName,
      vesselTypeDescription: vesselType.vesselTypeDescription,
      vesselCapacityTEU: vesselType.vesselCapacityTEU,
      maxRows: vesselType.operationalConstraints.maxRows,
      maxBays: vesselType.operationalConstraints.maxBays,
      maxTiers: vesselType.operationalConstraints.maxTiers,
    });
    setShowForm(true);
    setFormError(null);
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingVesselType(null);
    setFormError(null);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);

    try {
      const vesselTypeData: CreatingVesselTypeDto = {
        vesselTypeName: formData.vesselTypeName,
        vesselTypeDescription: formData.vesselTypeDescription,
        vesselCapacityTEU: Number(formData.vesselCapacityTEU),
        operationalConstraints: {
          maxRows: Number(formData.maxRows),
          maxBays: Number(formData.maxBays),
          maxTiers: Number(formData.maxTiers),
        },
      };

      if (editingVesselType) {
        const updateData: VesselType = {
          ...editingVesselType,
          ...vesselTypeData,
        };
        await vesselTypeService.updateVesselType(editingVesselType.id, updateData);
        alert('Vessel Type updated successfully!');
      } else {
        await vesselTypeService.createVesselType(vesselTypeData);
        alert('Vessel Type created successfully!');
      }
      
      await fetchVesselTypes();
      setShowForm(false);
      setEditingVesselType(null);
    } catch (err: any) {
      setFormError(err.response?.data?.message || err.message || 'Failed to save vessel type');
      console.error('Error saving vessel type:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete vessel type "${name}"?`)) {
      return;
    }

    try {
      await vesselTypeService.deleteVesselType(id);
      alert('Vessel Type deleted successfully!');
      await fetchVesselTypes();
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || 'Failed to delete vessel type');
      console.error('Error deleting vessel type:', err);
    }
  };

  return (
    <div className="vessel-types-page">
      <div className="page-header">
        <h1>🚢 Vessel Types Management</h1>
        {!showForm && (
          <button className="btn btn-primary" onClick={handleCreateNew}>
            + Create New Vessel Type
          </button>
        )}
      </div>

      {showForm && (
        <div className="form-section">
          <h2>{editingVesselType ? 'Edit Vessel Type' : 'Create New Vessel Type'}</h2>
          <form onSubmit={handleSubmitForm}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="vesselTypeName">Vessel Type Name *</label>
                <input
                  type="text"
                  id="vesselTypeName"
                  value={formData.vesselTypeName}
                  onChange={(e) => setFormData({ ...formData, vesselTypeName: e.target.value })}
                  required
                  maxLength={100}
                  disabled={saving}
                />
              </div>

              <div className="form-group">
                <label htmlFor="vesselCapacityTEU">Capacity (TEU) *</label>
                <input
                  type="number"
                  id="vesselCapacityTEU"
                  value={formData.vesselCapacityTEU}
                  onChange={(e) => setFormData({ ...formData, vesselCapacityTEU: e.target.value })}
                  required
                  min="0.01"
                  step="0.01"
                  disabled={saving}
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="vesselTypeDescription">Description *</label>
                <textarea
                  id="vesselTypeDescription"
                  value={formData.vesselTypeDescription}
                  onChange={(e) => setFormData({ ...formData, vesselTypeDescription: e.target.value })}
                  required
                  maxLength={500}
                  disabled={saving}
                  rows={3}
                />
              </div>

              <div className="form-group-header">
                <h3>Operational Constraints</h3>
              </div>

              <div className="form-group">
                <label htmlFor="maxRows">Max Rows *</label>
                <input
                  type="number"
                  id="maxRows"
                  value={formData.maxRows}
                  onChange={(e) => setFormData({ ...formData, maxRows: e.target.value })}
                  required
                  min="1"
                  step="1"
                  disabled={saving}
                />
              </div>

              <div className="form-group">
                <label htmlFor="maxBays">Max Bays *</label>
                <input
                  type="number"
                  id="maxBays"
                  value={formData.maxBays}
                  onChange={(e) => setFormData({ ...formData, maxBays: e.target.value })}
                  required
                  min="1"
                  step="1"
                  disabled={saving}
                />
              </div>

              <div className="form-group">
                <label htmlFor="maxTiers">Max Tiers *</label>
                <input
                  type="number"
                  id="maxTiers"
                  value={formData.maxTiers}
                  onChange={(e) => setFormData({ ...formData, maxTiers: e.target.value })}
                  required
                  min="1"
                  step="1"
                  disabled={saving}
                />
              </div>
            </div>

            {formError && (
              <div className="error-message">{formError}</div>
            )}

            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={handleCancelForm} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : (editingVesselType ? 'Update Vessel Type' : 'Create Vessel Type')}
              </button>
            </div>
          </form>
        </div>
      )}

      {!showForm && (
        <div className="filters-section">
          <h3>Search Filters</h3>
          <div className="filters">
            <input
              type="text"
              placeholder="Search by name..."
              value={filters.vesselTypeName}
              onChange={(e) => setFilters({ ...filters, vesselTypeName: e.target.value })}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <input
              type="text"
              placeholder="Search by description..."
              value={filters.vesselTypeDescription}
              onChange={(e) => setFilters({ ...filters, vesselTypeDescription: e.target.value })}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button className="btn btn-secondary" onClick={handleSearch}>
              Search
            </button>
            <button className="btn btn-secondary" onClick={handleClearFilters}>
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

      {loading ? (
        <div className="loading">Loading vessel types...</div>
      ) : (
        <>
          <div className="table-container">
            <table className="vessel-types-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Capacity (TEU)</th>
                  <th>Max Rows</th>
                  <th>Max Bays</th>
                  <th>Max Tiers</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vesselTypes.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="no-data">
                      No vessel types found. Click "Create New Vessel Type" to add one.
                    </td>
                  </tr>
                ) : (
                  vesselTypes.map((vesselType) => (
                    <tr key={vesselType.id}>
                      <td>{vesselType.vesselTypeName}</td>
                      <td>{vesselType.vesselTypeDescription}</td>
                      <td>{vesselType.vesselCapacityTEU.toFixed(2)}</td>
                      <td>{vesselType.operationalConstraints.maxRows}</td>
                      <td>{vesselType.operationalConstraints.maxBays}</td>
                      <td>{vesselType.operationalConstraints.maxTiers}</td>
                      <td className="actions">
                        <button
                          className="btn btn-small btn-edit"
                          onClick={() => handleEdit(vesselType)}
                          disabled={showForm}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-small btn-delete"
                          onClick={() => handleDelete(vesselType.id, vesselType.vesselTypeName)}
                          disabled={showForm}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="summary">
            Total: {vesselTypes.length} vessel type(s)
          </div>
        </>
      )}
    </div>
  );
};

export default VesselTypesPage;