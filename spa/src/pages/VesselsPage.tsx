import { useState, useEffect } from 'react';
import { vesselService } from '@/services';
import { Vessel, CreatingVesselDto, VesselType } from '@/types/vessel.types';
import { useTranslation } from 'react-i18next';
import './VesselsPage.css';

/**
 * Vessels Page
 * Displays and manages vessels
 * Aligned with backend API
 */



const VesselsPage = () => {
  const { t } = useTranslation();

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
  const [showCrewModal, setShowCrewModal] = useState(false);
  const [showSafetyCrewModal, setShowSafetyCrewModal] = useState(false);
  const [showVesselTypeModal, setShowVesselTypeModal] = useState(false);
  const [vesselTypes, setVesselTypes] = useState<VesselType[]>([]);
  const [tempPersonnel, setTempPersonnel] = useState({ name: '', role: '' });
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
    loadVesselTypes();
  }, []);

  const loadVesselTypes = async () => {
    try {
      const types = await vesselService.getAllVesselTypes();
      setVesselTypes(types);
    } catch (err) {
      console.error('Error loading vessel types:', err);
    }
  };

  const loadVessels = async (filters?: { name?: string, imoNumber?: string, owner?: string }) => {
    try {
      setLoading(true);
      setError(null);
      const data = await vesselService.getAllVessels(filters);
      setVessels(data);
    } catch (err) {
      setError(t('vessels.failedToLoadVessels'));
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

    if (!formData.vesselTypeId) {
      setError(t('vessels.errorSelectVesselType'));
      return;
    }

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
    setEditingCode(vessel.id);
    setFormData({
      imoNumber: vessel.imoNumber,
      vesselName: vessel.vesselName,
      owner: vessel.owner,
      captain: { name: vessel.captain.name, role: vessel.captain.role },
      crew: vessel.crew || [],
      safetyCrew: vessel.safetyCrew || [],
      vesselTypeId: typeof vessel.vesselType?.id === 'object'
        ? (vessel.vesselType?.id as any)?.value || ''
        : vessel.vesselType?.id || '',
    });
    setShowForm(true);
    setError(null);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete vessel "${name}"?`)) {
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

  const handleOpenCaptainModal = () => {
    // If role is empty, set default to 'Captain'
    if (!formData.captain.role) {
      setFormData(prev => ({
        ...prev,
        captain: { ...prev.captain, role: 'Captain' }
      }));
    }
    setShowCaptainModal(true);
  };

  const handleAddCrewMember = () => {
    if (!tempPersonnel.name.trim()) {
      alert(t('vessels.nameRequired'));
      return;
    }
    if (!tempPersonnel.role.trim()) {
      alert(t('vessels.roleRequired'));
      return;
    }

    setFormData(prev => ({
      ...prev,
      crew: [...(prev.crew || []), { name: tempPersonnel.name, role: tempPersonnel.role }]
    }));
    setTempPersonnel({ name: '', role: '' });
  };

  const handleRemoveCrewMember = (index: number) => {
    setFormData(prev => ({
      ...prev,
      crew: (prev.crew || []).filter((_, i) => i !== index)
    }));
  };

  const handleAddSafetyCrewMember = () => {
    if (!tempPersonnel.name.trim()) {
      alert(t('vessels.nameRequired'));
      return;
    }
    if (!tempPersonnel.role.trim()) {
      alert(t('vessels.roleRequired'));
      return;
    }

    setFormData(prev => ({
      ...prev,
      safetyCrew: [...(prev.safetyCrew || []), { name: tempPersonnel.name, role: tempPersonnel.role }]
    }));
    setTempPersonnel({ name: '', role: '' });
  };

  const handleRemoveSafetyCrewMember = (index: number) => {
    setFormData(prev => ({
      ...prev,
      safetyCrew: (prev.safetyCrew || []).filter((_, i) => i !== index)
    }));
  };

  const getVesselTypeName = (id: string) => {
    const type = vesselTypes.find(t => t.id === id);
    console.log('🔧 Vessel Type ID:', id, 'Found type:', type?.id, 'Name:', type?.vesselTypeName);
    return type ? type.vesselTypeName : t('vessels.notSelected');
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
      <div className="page-header">
        <h1>⚓ {t('vessels.title')}</h1>
      </div>

      {error && <div className="error-message">{error}</div>}
      {successMessage && <div className="success-message">{successMessage}</div>}

      <div className="vessels-header">
        <div className="search-section">
          <div className="search-section-header">
            <h3>{t('vessels.searchVessels')}</h3>
            {!showForm && (
              <button
                className="btn-primary"
                onClick={() => setShowForm(true)}
              >
                + {t('vessels.addNew')}
              </button>
            )}
          </div>

          <div className="search-filters">
            <div className="filter-group">
              <label htmlFor="search-name">{t('vessels.name')}</label>
              <input
                type="text"
                id="search-name"
                placeholder={t('vessels.searchByName')}
                value={searchFilters.name}
                onChange={(e) => handleFilterChange('name', e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>

            <div className="filter-group">
              <label htmlFor="search-imo">{t('vessels.imoNumber')}</label>
              <input
                type="text"
                id="search-imo"
                placeholder={t('vessels.searchByIMO')}
                value={searchFilters.imoNumber}
                onChange={(e) => handleFilterChange('imoNumber', e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                maxLength={7}
                pattern="[0-9]*"
              />
            </div>

            <div className="filter-group">
              <label htmlFor="search-owner">{t('vessels.owner')}</label>
              <input
                type="text"
                id="search-owner"
                placeholder={t('vessels.searchByOwner')}
                value={searchFilters.owner}
                onChange={(e) => handleFilterChange('owner', e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
          </div>

          <div className="search-actions">
            <button className="btn-search" onClick={handleSearch}>
              {t('vessels.search')}
            </button>
            {(searchFilters.name || searchFilters.imoNumber || searchFilters.owner) && (
              <button className="btn-clear" onClick={handleClearSearch}>
                {t('vessels.clearAll')}
              </button>
            )}
          </div>
        </div>
      </div>

      {showForm && (
        <div className="vessel-form-container">
          <h2 style={{ color: '#00c3ff' }}>{editingCode ? t('vessels.editVessel') : t('vessels.newVessel')}</h2>
          <form onSubmit={handleSubmit} className="vessel-form">
            {/* ===== TOP ROW: Basic Info ===== */}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="vesselName">{t('vessels.name')} *</label>
                <input
                  type="text"
                  id="vesselName"
                  name="vesselName"
                  value={formData.vesselName}
                  onChange={handleInputChange}
                  required
                  placeholder={t('vessels.namePlaceholder')}
                  maxLength={200}
                />
                <small className="field-hint">{t('vessels.nameHint')}</small>
              </div>

              <div className="form-group">
                <label htmlFor="imoNumber">{t('vessels.imoNumber')} *</label>
                <input
                  type="text"
                  id="imoNumber"
                  name="imoNumber"
                  value={formData.imoNumber}
                  onChange={handleInputChange}
                  required
                  disabled={!!editingCode}
                  placeholder={t('vessels.imoPlaceholder')}
                  maxLength={7}
                  pattern="[0-9]{7}"
                  title={t('vessels.imoHint')}
                />
                <small className="field-hint">{t('vessels.imoHint')}</small>
              </div>

              <div className="form-group">
                <label htmlFor="owner">{t('vessels.owner')} *</label>
                <input
                  type="text"
                  id="owner"
                  name="owner"
                  value={formData.owner}
                  onChange={handleInputChange}
                  required
                  placeholder={t('vessels.ownerPlaceholder')}
                  maxLength={200}
                />
                <small className="field-hint">{t('vessels.ownerHint')}</small>
              </div>

              <div className="form-group">
                <label htmlFor="captain">{t('vessels.captain')} *</label>
                <div className="captain-input-container">
                  <input
                    type="text"
                    id="captain-display"
                    value={formData.captain.name ? `${formData.captain.name} (${formData.captain.role})` : ''}
                    readOnly
                    placeholder={t('vessels.captainPlaceholder')}
                    className="captain-display-input"
                  />
                  <button
                    type="button"
                    className="btn-secondary btn-small"
                    onClick={handleOpenCaptainModal}
                  >
                    {t('vessels.setCaptainBtn')}
                  </button>
                </div>
                <small className="field-hint">{t('vessels.captainHint')}</small>
              </div>
            </div>

            {/* ===== BOTTOM ROW: Crew, Safety Crew, Vessel Type ===== */}
            <div className="form-row">
              <div className="form-group">
                <label>{t('vessels.crew')} ({formData.crew?.length || 0})</label>
                <div className="list-input-container">
                  <div className="list-display">
                    {!formData.crew || formData.crew.length === 0 ? (
                      <span className="placeholder-text">{t('vessels.noCrew')}</span>
                    ) : (
                      <span className="count-text">{formData.crew.length} member(s)</span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn-secondary btn-small"
                    onClick={() => setShowCrewModal(true)}
                  >
                    {t('vessels.manageCrew')}
                  </button>
                </div>
                <small className="field-hint">{t('vessels.crewHint')}</small>
              </div>

              <div className="form-group">
                <label>{t('vessels.safetyCrew')} {t('vessels.optional')} ({formData.safetyCrew?.length || 0})</label>
                <div className="list-input-container">
                  <div className="list-display">
                    {!formData.safetyCrew || formData.safetyCrew.length === 0 ? (
                      <span className="placeholder-text">{t('vessels.noSafetyCrew')}</span>
                    ) : (
                      <span className="count-text">{formData.safetyCrew.length} member(s)</span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn-secondary btn-small"
                    onClick={() => setShowSafetyCrewModal(true)}
                  >
                    {t('vessels.manageSafetyCrewBtn')}
                  </button>
                </div>
                <small className="field-hint">{t('vessels.safetyCrewHint')}</small>
              </div>

              <div className="form-group">
                <label>{t('vessels.vesselType')} *</label>
                <div className="list-input-container">
                  <div className="list-display">
                    {formData.vesselTypeId ? (
                      <span className="selected-text">{getVesselTypeName(formData.vesselTypeId)}</span>
                    ) : (
                      <span className="placeholder-text">{t('vessels.selectVesselType')}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn-secondary btn-small"
                    onClick={() => setShowVesselTypeModal(true)}
                  >
                    {t('vessels.selectType')}
                  </button>
                </div>
                <small className="field-hint">{t('vessels.vesselTypeHint')}</small>
                {!formData.vesselTypeId && <small className="error-hint">{t('vessels.errorSelectVesselType')}</small>}
              </div>
            </div>

            {/* ===== MODALS ===== */}

            {/* Captain Modal */}
            {showCaptainModal && (
              <div className="modal-overlay" onClick={() => setShowCaptainModal(false)}>
                <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                  <h3>{t('vessels.setCaptain')}</h3>
                  <div className="modal-form">
                    <div className="form-group">
                      <label>{t('vessels.personnelName')} *</label>
                      <input
                        type="text"
                        value={formData.captain.name}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          captain: { ...prev.captain, name: e.target.value }
                        }))}
                        placeholder={t('vessels.captainName')}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>{t('vessels.personnelRole')}</label>
                      <input
                        type="text"
                        value={formData.captain.role}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          captain: { ...prev.captain, role: e.target.value }
                        }))}
                        placeholder={t('vessels.captainRolePlaceholder')}
                        required
                      />
                    </div>
                  </div>
                  <div className="modal-actions">
                    <button type="button" className="btn-primary" onClick={() => setShowCaptainModal(false)}>
                      {t('common.save')}
                    </button>
                    <button type="button" className="btn-secondary" onClick={() => setShowCaptainModal(false)}>
                      {t('common.cancel')}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Crew Modal */}
            {showCrewModal && (
              <div className="modal-overlay" onClick={() => setShowCrewModal(false)}>
                <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                  <h3>{t('vessels.manageCrew')}</h3>
                  <div className="modal-form">
                    <div className="form-group">
                      <label>{t('vessels.personnelName')} *</label>
                      <input
                        type="text"
                        value={tempPersonnel.name}
                        onChange={(e) => setTempPersonnel(prev => ({ ...prev, name: e.target.value }))}
                        placeholder={t('vessels.crewMemberName')}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>{t('vessels.personnelRole')} *</label>
                      <input
                        type="text"
                        value={tempPersonnel.role}
                        onChange={(e) => setTempPersonnel(prev => ({ ...prev, role: e.target.value }))}
                        placeholder={t('vessels.rolePlaceholder')}
                        required
                      />
                    </div>
                    <button type="button" className="btn-primary btn-small" onClick={handleAddCrewMember}>
                      {t('vessels.addMember')}
                    </button>
                  </div>

                  <div className="personnel-list">
                    <h4>{t('vessels.currentCrew', { count: formData.crew?.length || 0 })}</h4>
                    {!formData.crew || formData.crew.length === 0 ? (
                      <p className="empty-list">{t('vessels.noCrew')}</p>
                    ) : (
                      <ul>
                        {(formData.crew || []).map((member, index) => (
                          <li key={index}>
                            <span>{member.name} {member.role && `(${member.role})`}</span>
                            <button
                              type="button"
                              className="btn-delete-small"
                              onClick={() => handleRemoveCrewMember(index)}
                            >
                              ✕
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="modal-actions">
                    <button type="button" className="btn-primary" onClick={() => {
                      setShowCrewModal(false);
                      setTempPersonnel({ name: '', role: '' });
                    }}>
                      {t('vessels.done')}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Safety Crew Modal */}
            {showSafetyCrewModal && (
              <div className="modal-overlay" onClick={() => setShowSafetyCrewModal(false)}>
                <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                  <h3>{t('vessels.manageSafetyCrew')}</h3>
                  <div className="modal-form">
                    <div className="form-group">
                      <label>{t('vessels.personnelName')} *</label>
                      <input
                        type="text"
                        value={tempPersonnel.name}
                        onChange={(e) => setTempPersonnel(prev => ({ ...prev, name: e.target.value }))}
                        placeholder={t('vessels.safetyCrewMemberName')}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>{t('vessels.personnelRole')} *</label>
                      <input
                        type="text"
                        value={tempPersonnel.role}
                        onChange={(e) => setTempPersonnel(prev => ({ ...prev, role: e.target.value }))}
                        placeholder={t('vessels.rolePlaceholder')}
                        required
                      />
                    </div>
                    <button type="button" className="btn-primary btn-small" onClick={handleAddSafetyCrewMember}>
                      {t('vessels.addMember')}
                    </button>
                  </div>

                  <div className="personnel-list">
                    <h4>{t('vessels.currentSafetyCrew', { count: formData.safetyCrew?.length || 0 })}</h4>
                    {!formData.safetyCrew || formData.safetyCrew.length === 0 ? (
                      <p className="empty-list">{t('vessels.noSafetyCrew')}</p>
                    ) : (
                      <ul>
                        {(formData.safetyCrew || []).map((member, index) => (
                          <li key={index}>
                            <span>{member.name} {member.role && `(${member.role})`}</span>
                            <button
                              type="button"
                              className="btn-delete-small"
                              onClick={() => handleRemoveSafetyCrewMember(index)}
                            >
                              ✕
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="modal-actions">
                    <button type="button" className="btn-primary" onClick={() => {
                      setShowSafetyCrewModal(false);
                      setTempPersonnel({ name: '', role: '' });
                    }}>
                      {t('vessels.done')}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Vessel Type Modal */}
            {showVesselTypeModal && (
              <div className="modal-overlay" onClick={() => setShowVesselTypeModal(false)}>
                <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                  <h3>{t('vessels.selectVesselTypeTitle')}</h3>
                  <div className="vessel-type-list">
                    {vesselTypes.length === 0 ? (
                      <p className="empty-list">{t('vessels.loadingVesselTypes')}</p>
                    ) : (
                      <ul>
                        {vesselTypes.map((type) => (
                          <li
                            key={type.id}
                            className={formData.vesselTypeId === type.id ? 'selected' : ''}
                            onClick={() => {
                              setFormData(prev => ({ ...prev, vesselTypeId: type.id }));
                              setShowVesselTypeModal(false);
                            }}
                          >
                            <strong>{type.vesselTypeName}</strong>
                            {type.vesselTypeDescription && <p>{type.vesselTypeDescription}</p>}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="modal-actions">
                    <button type="button" className="btn-secondary" onClick={() => setShowVesselTypeModal(false)}>
                      {t('common.cancel')}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Form Actions */}
            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {editingCode ? t('common.update') : t('common.create')} Vessel
              </button>
              <button type="button" className="btn-secondary" onClick={handleCancel}>
                {t('common.cancel')}
              </button>
            </div>
          </form>
        </div>
      )}

      {vessels.length === 0 ? (
        <div className="empty-state">
          <p>{t('vessels.noVesselsFound')} {searchTerm ? t('vessels.tryDifferentSearch') : t('vessels.addFirstVessel')}</p>
        </div>
      ) : (
        <div className="vessels-table">
          <table>
            <thead>
              <tr>
                <th>{t('vessels.name')}</th>
                <th>{t('vessels.imoNumber')}</th>
                <th>{t('vessels.owner')}</th>
                <th>{t('vessels.captain')}</th>
                <th>{t('vessels.vesselType')}</th>
                <th>{t('vessels.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {vessels.map((vessel) => {
                const captainName = vessel.captain?.name || '';
                const vesselTypeName = vessel.vesselType?.vesselTypeName || '';
                return (
                  <tr key={vessel.vesselName}>
                    <td><strong>{vessel.vesselName}</strong></td>
                    <td>{vessel.imoNumber}</td>
                    <td>{vessel.owner}</td>
                    <td>{captainName}</td>
                    <td>{vesselTypeName}</td>
                    <td>
                      <button
                        className="btn-small"
                        onClick={() => handleEdit(vessel)}
                      >
                        {t('common.edit')}
                      </button>
                      <button
                        className="btn-small btn-danger"
                        onClick={() => handleDelete(vessel.id, vessel.vesselName)}
                      >
                        {t('common.delete')}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <div className="summary">
        {t('vessels.totalVessels', { count: vessels.length })}
      </div>
    </div>
  );
};

export default VesselsPage;
