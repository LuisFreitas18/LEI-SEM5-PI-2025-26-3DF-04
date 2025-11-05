import { useState, useEffect } from 'react';
import { vesselService } from '@/services';
import { Vessel, CreatingVesselDto, VesselPersonnel, VesselType } from '@/types/vessel.types';
import './VesselsPage.css';

/**
 * Vessels Page
 * Displays and manages vessels
 * Aligned with backend API
 */
const VesselsPage = () => {
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [vesselTypes, setVesselTypes] = useState<VesselType[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingTypes, setLoadingTypes] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState<CreatingVesselDto>({
    vesselName: '',
    imoNumber: '',
    owner: '',
    captain: { name: '', role: 'Captain' },
    crew: [],
    safetyCrew: [],
    vesselTypeId: ''
  });

  // Form helpers for crew management
  const [newCrewMember, setNewCrewMember] = useState<VesselPersonnel>({ name: '', role: '' });
  const [newSafetyMember, setNewSafetyMember] = useState<VesselPersonnel>({ name: '', role: '' });

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    await Promise.all([loadVessels(), loadVesselTypes()]);
  };

  const loadVessels = async (search?: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await vesselService.getAllVessels();
      console.log('Loaded vessels:', data);
      
      let filteredData = Array.isArray(data) ? data : [];
      
      // Apply search filter if provided
      if (search?.trim()) {
        const searchLower = search.toLowerCase();
        filteredData = filteredData.filter(vessel => 
          (vessel.vesselName || '').toLowerCase().includes(searchLower) ||
          (vessel.imoNumber || '').toLowerCase().includes(searchLower) ||
          (vessel.owner || '').toLowerCase().includes(searchLower) ||
          (vessel.captain?.name || '').toLowerCase().includes(searchLower)
        );
      }
      
      setVessels(filteredData);
    } catch (err) {
      setError('Failed to load vessels. Please try again later.');
      console.error('Error loading vessels:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadVesselTypes = async () => {
    try {
      setLoadingTypes(true);
      const data = await vesselService.getAllVesselTypes();
      console.log('Loaded vessel types:', data);
      setVesselTypes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error loading vessel types:', err);
    } finally {
      setLoadingTypes(false);
    }
  };

  const handleSearch = () => {
    if (searchTerm.trim()) {
      loadVessels(searchTerm);
    } else {
      loadVessels();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCaptainChange = (field: keyof VesselPersonnel, value: string) => {
    setFormData(prev => ({
      ...prev,
      captain: {
        ...prev.captain,
        [field]: value
      }
    }));
  };

  const addCrewMember = () => {
    if (newCrewMember.name.trim() && newCrewMember.role.trim()) {
      setFormData(prev => ({
        ...prev,
        crew: [...prev.crew, { ...newCrewMember }]
      }));
      setNewCrewMember({ name: '', role: '' });
    }
  };

  const removeCrewMember = (index: number) => {
    setFormData(prev => ({
      ...prev,
      crew: prev.crew.filter((_, i) => i !== index)
    }));
  };

  const addSafetyMember = () => {
    if (newSafetyMember.name.trim() && newSafetyMember.role.trim()) {
      setFormData(prev => ({
        ...prev,
        safetyCrew: [...(prev.safetyCrew || []), { ...newSafetyMember }]
      }));
      setNewSafetyMember({ name: '', role: '' });
    }
  };

  const removeSafetyMember = (index: number) => {
    setFormData(prev => ({
      ...prev,
      safetyCrew: prev.safetyCrew?.filter((_, i) => i !== index) || []
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('📝 Submitting vessel form:', formData);
    console.log('🔧 Editing ID:', editingId);
    
    setError(null);
    setSuccessMessage(null);
    
    // Validation
    if (!formData.captain.name.trim()) {
      setError('Captain name is required');
      return;
    }
    
    if (!formData.vesselTypeId) {
      setError('Please select a vessel type');
      return;
    }
    
    try {
      if (editingId) {
        // Update existing vessel
        console.log('⚙️ Updating vessel:', editingId, formData);
        const result = await vesselService.updateVessel(editingId, formData);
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
      setEditingId(null);
      resetForm();
      await loadVessels();
    } catch (err: any) {
      console.error('❌ Full error:', err);
      console.error('❌ Error response:', err.response);
      console.error('❌ Error data:', err.response?.data);
      
      const errorMessage = err.response?.data?.Message || err.response?.data?.message || 
                          err.message ||
                          `Failed to ${editingId ? 'update' : 'create'} vessel.`;
      setError(errorMessage);
    }
  };

  const handleEdit = (vessel: Vessel) => {
    setEditingId(vessel.id);
    setFormData({
      vesselName: vessel.vesselName || '',
      imoNumber: vessel.imoNumber || '',
      owner: vessel.owner || '',
      captain: vessel.captain || { name: '', role: 'Captain' },
      crew: Array.isArray(vessel.crew) ? vessel.crew : [],
      safetyCrew: Array.isArray(vessel.safetyCrew) ? vessel.safetyCrew : [],
      vesselTypeId: vessel.vesselTypeId || ''
    });
    setShowForm(true);
    setError(null);
  };

  const handleDelete = async (id: string, vesselName: string) => {
    if (!window.confirm(`Are you sure you want to delete vessel "${vesselName}"?`)) {
      return;
    }

    setError(null);
    setSuccessMessage(null);

    try {
      await vesselService.deleteVessel(id);
      setSuccessMessage(`Vessel "${vesselName}" deleted successfully!`);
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
      captain: { name: '', role: 'Captain' },
      crew: [],
      safetyCrew: [],
      vesselTypeId: ''
    });
    setNewCrewMember({ name: '', role: '' });
    setNewSafetyMember({ name: '', role: '' });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    resetForm();
    setError(null);
    setSuccessMessage(null);
  };

  const getVesselTypeName = (vesselTypeId: string) => {
    if (!vesselTypeId) return 'Unknown';
    const vesselType = vesselTypes.find(vt => vt.id === vesselTypeId);
    return vesselType?.vesselTypeName || vesselTypeId;
  };

  // ✅ Helper function to safely render vessel data
  const renderVesselCellData = (data: any): string => {
    if (data === null || data === undefined) return 'N/A';
    if (typeof data === 'string') return data;
    if (typeof data === 'number') return data.toString();
    if (typeof data === 'object') {
      // If it's an object, convert to string
      return JSON.stringify(data);
    }
    return String(data);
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
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search vessels by name, IMO, owner, or captain..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button className="btn-search" onClick={handleSearch}>
            Search
          </button>
          {searchTerm && (
            <button className="btn-clear" onClick={() => { setSearchTerm(''); loadVessels(); }}>
              Clear
            </button>
          )}
        </div>
        {!showForm && (
          <button 
            className="btn-primary" 
            onClick={() => setShowForm(true)}
          >
            Add New Vessel
          </button>
        )}
      </div>

      {showForm && (
        <div className="vessel-form-container">
          <h2>{editingId ? 'Edit Vessel' : 'New Vessel'}</h2>
          <form onSubmit={handleSubmit} className="vessel-form">
            
            {/* Basic Information */}
            <div className="form-section">
              <h3>Basic Information</h3>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="vesselName">Vessel Name *</label>
                  <input
                    type="text"
                    id="vesselName"
                    name="vesselName"
                    value={formData.vesselName}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g., Ocean Explorer"
                  />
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
                    placeholder="e.g., IMO1234567"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="owner">Owner *</label>
                  <input
                    type="text"
                    id="owner"
                    name="owner"
                    value={formData.owner}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g., Ocean Shipping Co."
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="vesselTypeId">Vessel Type *</label>
                  <select
                    id="vesselTypeId"
                    name="vesselTypeId"
                    value={formData.vesselTypeId}
                    onChange={handleInputChange}
                    required
                    disabled={loadingTypes}
                  >
                    <option value="">
                      {loadingTypes ? 'Loading vessel types...' : 'Select Vessel Type'}
                    </option>
                    {vesselTypes.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.vesselTypeName} ({type.vesselCapacityTEU} TEU)
                      </option>
                    ))}
                  </select>
                  {loadingTypes && <small className="field-hint">Loading available vessel types...</small>}
                </div>
              </div>
            </div>

            {/* Captain Information */}
            <div className="form-section">
              <h3>Captain Information</h3>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="captainName">Captain Name *</label>
                  <input
                    type="text"
                    id="captainName"
                    value={formData.captain.name}
                    onChange={(e) => handleCaptainChange('name', e.target.value)}
                    required
                    placeholder="e.g., John Smith"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="captainRole">Captain Role</label>
                  <input
                    type="text"
                    id="captainRole"
                    value={formData.captain.role}
                    onChange={(e) => handleCaptainChange('role', e.target.value)}
                    placeholder="Captain"
                  />
                </div>
              </div>
            </div>

            {/* Crew Management */}
            <div className="form-section">
              <h3>Crew Management</h3>
              
              <div className="crew-add-section">
                <h4>Add Crew Member</h4>
                <div className="form-row">
                  <div className="form-group">
                    <input
                      type="text"
                      placeholder="Crew member name"
                      value={newCrewMember.name}
                      onChange={(e) => setNewCrewMember(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <input
                      type="text"
                      placeholder="Role (e.g., Engineer, Cook)"
                      value={newCrewMember.role}
                      onChange={(e) => setNewCrewMember(prev => ({ ...prev, role: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <button type="button" onClick={addCrewMember} className="btn-small btn-primary">
                      Add Crew
                    </button>
                  </div>
                </div>
              </div>

              {formData.crew.length > 0 && (
                <div className="crew-list">
                  <h4>Current Crew ({formData.crew.length})</h4>
                  {formData.crew.map((member, index) => (
                    <div key={index} className="crew-item">
                      <span><strong>{member.name}</strong> - {member.role}</span>
                      <button 
                        type="button" 
                        onClick={() => removeCrewMember(index)}
                        className="btn-small btn-danger"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Safety Crew Management */}
            <div className="form-section">
              <h3>Safety Crew Management (Optional)</h3>
              
              <div className="crew-add-section">
                <h4>Add Safety Crew Member</h4>
                <div className="form-row">
                  <div className="form-group">
                    <input
                      type="text"
                      placeholder="Safety crew member name"
                      value={newSafetyMember.name}
                      onChange={(e) => setNewSafetyMember(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <input
                      type="text"
                      placeholder="Safety role (e.g., Safety Officer)"
                      value={newSafetyMember.role}
                      onChange={(e) => setNewSafetyMember(prev => ({ ...prev, role: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <button type="button" onClick={addSafetyMember} className="btn-small btn-primary">
                      Add Safety
                    </button>
                  </div>
                </div>
              </div>

              {formData.safetyCrew && formData.safetyCrew.length > 0 && (
                <div className="crew-list">
                  <h4>Current Safety Crew ({formData.safetyCrew.length})</h4>
                  {formData.safetyCrew.map((member, index) => (
                    <div key={index} className="crew-item">
                      <span><strong>{member.name}</strong> - {member.role}</span>
                      <button 
                        type="button" 
                        onClick={() => removeSafetyMember(index)}
                        className="btn-small btn-danger"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {editingId ? 'Update' : 'Create'} Vessel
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
                <th>Vessel Type</th>
                <th>Crew Count</th>
                <th>Safety Crew</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {vessels.map((vessel) => (
                <tr key={vessel.id || `vessel-${Math.random()}`}>
                  <td><strong>{renderVesselCellData(vessel.vesselName)}</strong></td>
                  <td>{renderVesselCellData(vessel.imoNumber)}</td>
                  <td>{renderVesselCellData(vessel.owner)}</td>
                  <td>
                    {vessel.captain 
                      ? `${vessel.captain.name || 'N/A'} (${vessel.captain.role || 'N/A'})`
                      : 'N/A'
                    }
                  </td>
                  <td>{getVesselTypeName(vessel.vesselTypeId)}</td>
                  <td>{Array.isArray(vessel.crew) ? vessel.crew.length : 0}</td>
                  <td>{Array.isArray(vessel.safetyCrew) ? vessel.safetyCrew.length : 0}</td>
                  <td>
                    <button 
                      className="btn-small" 
                      onClick={() => handleEdit(vessel)}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn-small btn-danger" 
                      onClick={() => handleDelete(vessel.id, vessel.vesselName || 'Unknown')}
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