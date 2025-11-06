import { useState, useEffect } from 'react';
import { vesselService } from '@/services';
import { Vessel, CreatingVesselDto, VesselType, VesselPersonnel} from '@/types/vessel.types';
import './VesselsPage.css';

/**
 * Vessels Page
 * Displays and manages vessels
 * Aligned with backend API
 */



const VesselsPage = () => {
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [searchTerm] = useState('');
  const [searchFilters, setSearchFilters] = useState({
    name: '',
    imoNumber: '',
    owner: ''
  });
  const [showCaptainModal, setShowCaptainModal] = useState(false);
  const [formData, setFormData] = useState<CreatingVesselDto>({
    vesselName: '',
    imoNumber: '',
    owner: '',
    captain: { name: '', role: '' },
    crew: [],
    safetyCrew: [],
    vesselTypeId: ''
  });

  useEffect(() => {
    loadVessels();
  }, []);

  const loadVessels = async (filters?: { name?: string, imoNumber?: string, owner?: string }) => {
    try {
      setLoading(true);
      setError(null);
      const data = await vesselService.getAllVessels(filters);
      setVessels(data);
    } catch (err) {
      setError('Failed to load vessels. Please try again later.');
      console.error('Error loading vessels:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    // Create filters for non-empty fields
    const filters: any = {};
    if (searchFilters.name.trim()) filters.name = searchFilters.name.trim();
    if (searchFilters.imoNumber.trim()) filters.imoNumber = searchFilters.imoNumber.trim();
    if (searchFilters.owner.trim()) filters.owner = searchFilters.owner.trim();

    // If there are no filters, load all vessels
    if (Object.keys(filters).length === 0) {
      loadVessels();
    } else {
      loadVessels(filters);
    }
  };

  const handleClearSearch = () => {
    setSearchFilters({ name: '', imoNumber: '', owner: '' });
    loadVessels();
  };

  const handleFilterChange = (field: string, value: string) => {
    setSearchFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('📝 Submitting form:', formData);
    console.log('🔧 Editing code:', editingCode);
    
    setError(null);
    setSuccessMessage(null);
    
    try {
      if (editingCode) {
        // Update existing vessel
        console.log('⚙️ Updating vessel:', editingCode, formData);
        const result = await vesselService.updateVessel(editingCode, formData);
        console.log('✅ Updated successfully:', result);
        setSuccessMessage(`Vessel "${result.vesselName}" updated successfully!`);
      } else {
        // Create new vessel
        console.log('➕ Creating vessel:', formData);
        const result = await vesselService.createVessel(formData);
        console.log('✅ Created successfully:', result);
        setSuccessMessage(`Vessel "${result.vesselName}" created successfully!`);
      }
      
      // Reset form and reload data
      setShowForm(false);
      setEditingCode(null);
      resetForm();
      await loadVessels();
    } catch (err: any) {
      console.error('❌ Full error:', err);
      console.error('❌ Error response:', err.response);
      console.error('❌ Error data:', err.response?.data);
      
      const errorMessage = err.response?.data?.Message || err.response?.data?.message || 
                          err.message ||
                          `Failed to ${editingCode ? 'update' : 'create'} vessel.`;
      setError(errorMessage);
    }
  };

  const handleEdit = (vessel: Vessel) => {
    setEditingCode(vessel.imoNumber);
    setFormData({
      imoNumber: vessel.imoNumber,
      vesselName: vessel.vesselName,
      owner: vessel.owner,
      captain: { name: vessel.captain.name, role: vessel.captain.role },
      crew: vessel.crew,
      safetyCrew: vessel.safetyCrew,
      vesselTypeId: vessel.vesselType.id,
    });
    setShowForm(true);
    setError(null);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(`Are you sure you want to delete vessel "${id}"?`)) {
      return;
    }

    setError(null);
    setSuccessMessage(null);

    try {
      await vesselService.deleteVessel(id);
      setSuccessMessage(`Vessel "${id}" deleted successfully!`);
      await loadVessels();
    } catch (err: any) {
      const errorMessage = err.response?.data?.Message || err.response?.data?.message || 
                          'Failed to delete vessel.';
      setError(errorMessage);
      console.error('Error deleting vessel:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      vesselName: '',
      imoNumber: '',
      owner: '',
      captain: { name: '', role: '' },
      crew: [],
      safetyCrew: [],
      vesselTypeId: '',
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingCode(null);
    resetForm();
    setError(null);
    setSuccessMessage(null);
  };

  if (loading) {
    return <div className="loading">Loading vessels...</div>;
  }

  return (
    <div className="vessels-page">
      <h1>Vessels Management</h1>
      
      {error && <div className="error-message">{error}</div>}
      {successMessage && <div className="success-message">{successMessage}</div>}

      <div className="vessels-header">
        <div className="search-section">
          <div className="search-section-header">
            <h3>Search Vessels</h3>
            {!showForm && (
              <button 
                className="btn-primary" 
                onClick={() => setShowForm(true)}
              >
                Add New Vessel
              </button>
            )}
          </div>
          
          <div className="search-filters">
            <div className="filter-group">
              <label htmlFor="search-name">Name</label>
              <input
                type="text"
                id="search-name"
                placeholder="Search by vessel name..."
                value={searchFilters.name}
                onChange={(e) => handleFilterChange('name', e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            
            <div className="filter-group">
              <label htmlFor="search-imo">IMO Number</label>
              <input
                type="text"
                id="search-imo"
                placeholder="Search by IMO number..."
                value={searchFilters.imoNumber}
                onChange={(e) => handleFilterChange('imoNumber', e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                maxLength={7}
                pattern="[0-9]*"
              />
            </div>
            
            <div className="filter-group">
              <label htmlFor="search-owner">Owner</label>
              <input
                type="text"
                id="search-owner"
                placeholder="Search by owner..."
                value={searchFilters.owner}
                onChange={(e) => handleFilterChange('owner', e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
          </div>
          
          <div className="search-actions">
            <button className="btn-search" onClick={handleSearch}>
              Search
            </button>
            {(searchFilters.name || searchFilters.imoNumber || searchFilters.owner) && (
              <button className="btn-clear" onClick={handleClearSearch}>
                Clear All
              </button>
            )}
          </div>
        </div>
      </div>

      {showForm && (
        <div className="vessel-form-container">
          <h2 style={{ color: '#00c3ff' }}>{editingCode ? 'Edit Vessel' : 'New Vessel'}</h2>
          <form onSubmit={handleSubmit} className="vessel-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="vesselName">Name *</label>
                <input
                  type="text"
                  id="vesselName"
                  name="vesselName"
                  value={formData.vesselName}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., Atlantic Explorer"
                  maxLength={200}
                />
                <small className="field-hint">Max 200 characters</small>
              </div>

              <div className="form-group">
                <label htmlFor="imoNumber">IMO Number *</label>
                <input
                  type="text"
                  id="imoNumber"
                  name="imoNumber"
                  value={formData.imoNumber}
                  onChange={handleInputChange}
                  required
                  disabled={!!editingCode}
                  placeholder="e.g., 9074729"
                  maxLength={7}
                  pattern="[0-9]{7}"
                  title="7 digits IMO number"
                />
                <small className="field-hint">
                  7 digits IMO number (check digit)
                </small>
              </div>

              <div className="form-group">
                <label htmlFor="owner">Owner *</label>
                <input
                  type="text"
                  id="owner"
                  name="owner"
                  value={formData.owner}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., Owner Name"
                  maxLength={200}
                />
                <small className="field-hint">Max 200 characters</small>
              </div>

                <div className="form-group">
                <label htmlFor="captain">Captain *</label>
                <div className="captain-input-container">
                  <input
                  type="text"
                  id="captain-display"
                  value={formData.captain.name ? `${formData.captain.name} (${formData.captain.role})` : ''}
                  readOnly
                  placeholder="Click to set captain details"
                  className="captain-display-input"
                  />
                  <button
                  type="button"
                  className="btn-secondary btn-small"
                  onClick={() => setShowCaptainModal(true)}
                  >
                  {formData.captain.name ? 'Edit' : 'Set'} Captain
                  </button>
                </div>
                <small className="field-hint">
                  Captain name and role required
                </small>
                </div>

                {showCaptainModal && (
                <div className="modal-overlay">
                  <div className="modal" style={{ color: '#2e7d32' }}>
                  <h3>Captain Details</h3>
                  <div className="modal-form">
                    <div className="form-group">
                    <label htmlFor="captain-name">Name *</label>
                    <input
                      type="text"
                      id="captain-name"
                      value={formData.captain.name}
                      onChange={(e) => setFormData(prev => ({
                      ...prev,
                      captain: { ...prev.captain, name: e.target.value }
                      }))}
                      required
                      placeholder="Name"
                      maxLength={100}
                    />
                    </div>
                    <div className="form-group">
                    <label htmlFor="captain-role">Role *</label>
                    <input
                      type="text"
                      id="captain-role"
                      value={formData.captain.role}
                      onChange={(e) => setFormData(prev => ({
                      ...prev,
                      captain: { ...prev.captain, role: e.target.value }
                      }))}
                      required
                      placeholder="Captain"
                      maxLength={50}
                    />
                    </div>
                  </div>
                  <div className="modal-actions">
                    <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setShowCaptainModal(false)}
                    disabled={!formData.captain.name || !formData.captain.role}
                    >
                    Save
                    </button>
                    <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setShowCaptainModal(false)}
                    >
                    Cancel
                    </button>
                  </div>
                  </div>
                </div>
                )}
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {editingCode ? 'Update' : 'Create'} Vessel
              </button>
              <button type="button" className="btn-secondary" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {vessels.length === 0 ? (
        <div className="empty-state">
          <p>No vessels found. {searchTerm ? 'Try a different search term.' : 'Add your first vessel to get started.'}</p>
        </div>
      ) : (
        <div className="vessels-table">
          <table>
            <thead>
              <tr>
                <th>Vessel Name</th>
                <th>IMO Number</th>
                <th>Owner</th>
                <th>Captain</th>
                <th>VesselType</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {vessels.map((vessel) => (
                <tr key={vessel.vesselName}>
                  <td><strong>{vessel.vesselName}</strong></td>
                  <td>{vessel.imoNumber}</td>
                  <td>{vessel.owner}</td>
                  <td>{vessel.captain.name}</td>
                  <td>{vessel.vesselType.vesselTypeName}</td>
                  <td>
                    <button 
                      className="btn-small" 
                      onClick={() => handleEdit(vessel)}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn-small btn-danger" 
                      onClick={() => handleDelete(vessel.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default VesselsPage;
