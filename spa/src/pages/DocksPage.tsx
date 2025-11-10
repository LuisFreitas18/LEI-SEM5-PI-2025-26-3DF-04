import React, { useState, useEffect } from 'react';
import { dockService } from '@/services/api/dockService';
import { Dock, SearchDock, CreatingDockDto } from '@/types/dock.types';
import './DocksPage.css';

const DocksPage: React.FC = () => {
  const [docks, setDocks] = useState<Dock[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<SearchDock>({
    name: '',
    location: '',
    vesselTypeName: '',
  });

  const [showForm, setShowForm] = useState(false);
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

  useEffect(() => {
    fetchDocks();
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
        <h1> Docks Management</h1>
        {!showForm && (
          <button className="btn btn-primary" onClick={handleCreateNew}>
            + Create New Dock
          </button>
        )}
      </div>

      {showForm && (
        <div className="form-section">
          <h2>{editingDock ? 'Edit Dock' : 'Create New Dock'}</h2>
          <form onSubmit={handleSubmitForm}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="dockName">Dock Name *</label>
                <input
                  type="text"
                  id="dockName"
                  value={formData.dockName}
                  onChange={(e) => setFormData({ ...formData, dockName: e.target.value })}
                  required
                  maxLength={100}
                  disabled={saving}
                  placeholder="e.g., Dock A1"
                />
              </div>

              <div className="form-group">
                <label htmlFor="dockLocation">Location *</label>
                <input
                  type="text"
                  id="dockLocation"
                  value={formData.dockLocation}
                  onChange={(e) => setFormData({ ...formData, dockLocation: e.target.value })}
                  required
                  maxLength={200}
                  disabled={saving}
                  placeholder="e.g., North Port"
                />
              </div>

              <div className="form-group">
                <label htmlFor="lenght">Length (m) *</label>
                <input
                  type="number"
                  id="length"
                  value={formData.length || ''}
                  onChange={(e) => setFormData({ ...formData, length: Number(e.target.value) })}
                  required
                  min="0.01"
                  step="0.01"
                  disabled={saving}
                  placeholder="e.g., 150.5"
                />
              </div>

              <div className="form-group">
                <label htmlFor="depth">Depth (m) *</label>
                <input
                  type="number"
                  id="depth"
                  value={formData.depth || ''}
                  onChange={(e) => setFormData({ ...formData, depth: Number(e.target.value) })}
                  required
                  min="0.01"
                  step="0.01"
                  disabled={saving}
                  placeholder="e.g., 12.3"
                />
              </div>

              <div className="form-group">
                <label htmlFor="maxDraft">Max Draft (m) *</label>
                <input
                  type="number"
                  id="maxDraft"
                  value={formData.maxDraft || ''}
                  onChange={(e) => setFormData({ ...formData, maxDraft: Number(e.target.value) })}
                  required
                  min="0.01"
                  step="0.01"
                  disabled={saving}
                  placeholder="e.g., 10.5"
                />
              </div>
            </div>

            {formError && (
              <div className="error-message">{formError}</div>
            )}

            <div className="form-actions">
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={handleCancelForm} 
                disabled={saving}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={saving}
              >
                {saving ? 'Saving...' : (editingDock ? 'Update Dock' : 'Create Dock')}
              </button>
            </div>
          </form>
        </div>
      )}

      {!showForm && (
        <div className="filters-section">
          <h3> Search Filters</h3>
          <div className="filters">
            <input
              type="text"
              placeholder="Search by name..."
              value={filters.name || ''}
              onChange={(e) => setFilters({ ...filters, name: e.target.value })}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <input
              type="text"
              placeholder="Search by location..."
              value={filters.location || ''}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <input
              type="text"
              placeholder="Search by vessel type..."
              value={filters.vesselTypeName || ''}
              onChange={(e) => setFilters({ ...filters, vesselTypeName: e.target.value })}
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
          <strong> Error:</strong> {error}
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
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {docks.length === 0 ? (
              <tr>
                <td colSpan={6} className="no-data">
                  No docks found. Click "Create New Dock" to add one.
                </td>
              </tr>
            ) : (
              docks.map((dock) => (
                <tr key={dock.id}>
                  <td>{dock.dockName}</td>
                  <td>{dock.dockLocation}</td>
                  <td>{dock.length.toFixed(2)}</td>
                  <td>{dock.depth.toFixed(2)}</td>
                  <td>{dock.maxDraft.toFixed(2)}</td>
                  <td className="actions">
                    <button
                      className="btn btn-small btn-edit"
                      onClick={() => handleEdit(dock)}
                      disabled={showForm}
                      title="Edit this dock"
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-small btn-delete"
                      onClick={() => handleDelete(dock.id, dock.dockName)}
                      disabled={showForm}
                      title="Delete this dock"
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
        Total: <strong>{docks.length}</strong> dock(s)
      </div>
    </div>
  );
};

export default DocksPage;