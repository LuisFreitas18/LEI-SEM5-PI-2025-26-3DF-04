import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { resourceService, qualificationService, dockService } from '@/services';
import { 
  Resource, 
  CreatingResourceDto, 
  ResourceStatus, 
  ResourceStatusLabels
} from '@/types/resource.types';
import { Qualification } from '@/types/qualification.types';
import { Dock } from '@/types/dock.types';
import './ResourcesPage.css';

/**
 * Resources Page
 * Displays and manages physical resources (cranes, trucks)
 * Aligned with backend API
 */
const ResourcesPage = () => {
  const { t } = useTranslation();
  const [resources, setResources] = useState<Resource[]>([]);
  const [qualifications, setQualifications] = useState<Qualification[]>([]);
  const [docks, setDocks] = useState<Dock[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [kindFilter, setKindFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  
  const [formData, setFormData] = useState<CreatingResourceDto>({
    code: '',
    description: '',
    isMovable: false,
    staticType: 'STS_Crane',
    movableType: null,
    craneContainersPerHour: null,
    truckContainersPerTrip: null,
    truckAverageSpeedPerHour: null,
    setupTimeSeconds: 0,
    assignedDockId: null,
    requiredQualificationCodes: [],
  });

  useEffect(() => {
    loadResources();
    loadQualifications();
    loadDocks();
  }, []);

  const loadResources = async (filters?: any) => {
    try {
      setLoading(true);
      setError(null);
      const data = await resourceService.getAllResources(filters);
      console.log('📦 Resources loaded:', data);
      // Debug: check status values
      data.forEach(r => console.log(`Resource ${r.code}: status = ${r.status} (${typeof r.status})`));
      setResources(data);
    } catch (err) {
      setError(t('resources.loadError'));
      console.error('Error loading resources:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadQualifications = async () => {
    try {
      const data = await qualificationService.getAllQualifications();
      setQualifications(data);
    } catch (err) {
      console.error('Error loading qualifications:', err);
    }
  };

  const loadDocks = async () => {
    try {
      const data = await dockService.getAllDocks();
      setDocks(data);
    } catch (err) {
      console.error('Error loading docks:', err);
    }
  };

  const handleSearch = () => {
    const filters: any = {};
    if (searchTerm.trim()) {
      filters.search = searchTerm;
    }
    if (kindFilter) {
      filters.kind = kindFilter;
    }
    if (statusFilter) {
      filters.status = parseInt(statusFilter);
    }
    loadResources(Object.keys(filters).length > 0 ? filters : undefined);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else if (type === 'number') {
      setFormData(prev => ({
        ...prev,
        [name]: value === '' ? null : parseFloat(value)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value === '' ? null : value
      }));
    }
  };

  const handleIsMovableChange = (isMovable: boolean) => {
    setFormData(prev => ({
      ...prev,
      isMovable,
      staticType: isMovable ? null : 'STS_Crane',
      movableType: isMovable ? 'YardCrane' : null,
      craneContainersPerHour: isMovable ? null : prev.craneContainersPerHour,
      truckContainersPerTrip: null,
      truckAverageSpeedPerHour: null,
      assignedDockId: isMovable ? null : prev.assignedDockId,
    }));
  };

  const handleResourceTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    const isTruck = value === 'Truck';
    
    setFormData(prev => ({
      ...prev,
      movableType: value,
      craneContainersPerHour: isTruck ? null : prev.craneContainersPerHour,
      truckContainersPerTrip: isTruck ? 2 : null,
      truckAverageSpeedPerHour: isTruck ? 60 : null,
    }));
  };

  const handleQualificationToggle = (code: string) => {
    setFormData(prev => {
      const qualifications = prev.requiredQualificationCodes || [];
      const hasQualification = qualifications.includes(code);
      
      const newQualifications = hasQualification
        ? qualifications.filter(q => q !== code)
        : [...qualifications, code];
      
      console.log('🎓 Qualification toggled:', code);
      console.log('   Previous:', qualifications);
      console.log('   New:', newQualifications);
      
      return {
        ...prev,
        requiredQualificationCodes: newQualifications
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setError(null);
    setSuccessMessage(null);
    
    try {
      if (editingId) {
        const updateData = {
          id: editingId,
          code: formData.code,
          description: formData.description,
          isMovable: formData.isMovable,
          staticType: formData.staticType,
          movableType: formData.movableType,
          craneContainersPerHour: formData.craneContainersPerHour,
          truckContainersPerTrip: formData.truckContainersPerTrip,
          truckAverageSpeedPerHour: formData.truckAverageSpeedPerHour,
          setupTimeSeconds: formData.setupTimeSeconds,
          assignedDockId: formData.assignedDockId,
          requiredQualificationCodes: formData.requiredQualificationCodes,
        };
        console.log('📝 Updating resource with data:', updateData);
        console.log('🎓 Qualifications being sent:', updateData.requiredQualificationCodes);
        console.log('🎓 FormData qualifications:', formData.requiredQualificationCodes);
        const result = await resourceService.updateResource(formData.code, updateData);
        setSuccessMessage(t('resources.updateSuccess', { code: result.code }));
      } else {
        console.log('📝 Creating resource with data:', formData);
        console.log('   Qualifications:', formData.requiredQualificationCodes);
        const result = await resourceService.createResource(formData);
        setSuccessMessage(t('resources.createSuccess', { code: result.code }));
      }
      
      setShowForm(false);
      setEditingId(null);
      resetForm();
      await loadResources();
    } catch (err: any) {
      const errorMessage = err.response?.data?.Message || err.response?.data?.message || 
                          err.message ||
                          t(editingId ? 'resources.updateError' : 'resources.createError');
      setError(errorMessage);
    }
  };

  const handleEdit = (resource: Resource) => {
    console.log('✏️ Editing resource:', resource.code);
    console.log('   Original qualifications:', resource.requiredQualifications);
    setEditingId(resource.id);
    setFormData({
      code: resource.code,
      description: resource.description,
      isMovable: resource.isMovable,
      staticType: resource.isMovable ? null : 'STS_Crane',
      movableType: resource.isMovable ? (resource.typeName.includes('Truck') ? 'Truck' : 'YardCrane') : null,
      craneContainersPerHour: resource.craneContainersPerHour,
      truckContainersPerTrip: resource.truckContainersPerTrip,
      truckAverageSpeedPerHour: resource.truckAverageSpeedPerHour,
      setupTimeSeconds: resource.setupTimeSeconds,
      assignedDockId: resource.assignedDockId,
      requiredQualificationCodes: resource.requiredQualifications,
    });
    console.log('   FormData after set:', { requiredQualificationCodes: resource.requiredQualifications });
    setShowForm(true);
    setError(null);
  };

  const handleDelete = async (code: string) => {
    if (!window.confirm(t('resources.deleteConfirm', { code }))) {
      return;
    }

    setError(null);
    setSuccessMessage(null);

    try {
      await resourceService.deleteResource(code);
      setSuccessMessage(t('resources.deleteSuccess', { code }));
      await loadResources();
    } catch (err: any) {
      const errorMessage = err.response?.data?.Message || err.response?.data?.message || 
                          t('resources.deleteError');
      setError(errorMessage);
    }
  };

  const handleStatusChange = async (code: string, action: 'activate' | 'deactivate' | 'maintenance') => {
    setError(null);
    setSuccessMessage(null);

    try {
      let result: Resource;
      switch (action) {
        case 'activate':
          result = await resourceService.activateResource(code);
          break;
        case 'deactivate':
          result = await resourceService.deactivateResource(code);
          break;
        case 'maintenance':
          result = await resourceService.setMaintenance(code);
          break;
      }
      setSuccessMessage(t('resources.statusChangeSuccess', { code, status: ResourceStatusLabels[result.status] }));
      await loadResources();
    } catch (err: any) {
      const errorMessage = err.response?.data?.Message || err.response?.data?.message || 
                          t('resources.statusChangeError');
      setError(errorMessage);
    }
  };

  const resetForm = () => {
    setFormData({
      code: '',
      description: '',
      isMovable: false,
      staticType: 'STS_Crane',
      movableType: null,
      craneContainersPerHour: null,
      truckContainersPerTrip: null,
      truckAverageSpeedPerHour: null,
      setupTimeSeconds: 0,
      assignedDockId: null,
      requiredQualificationCodes: [],
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    resetForm();
    setError(null);
    setSuccessMessage(null);
  };

  const getStatusIcon = (status: ResourceStatus) => {
    switch (status) {
      case ResourceStatus.Active:
        return '🟢';
      case ResourceStatus.Inactive:
        return '🔴';
      case ResourceStatus.Maintenance:
        return '🟡';
      default:
        return '⚪';
    }
  };

  const getResourceIcon = (typeName: string) => {
    if (typeName.includes('STS')) return '🏗️';
    if (typeName.includes('Yard')) return '🚡';
    if (typeName.includes('Truck')) return '🚚';
    return '📦';
  };

  if (loading) {
    return <div className="loading">{t('common.loading')}</div>;
  }

  return (
    <div className="resources-page">
      <div className="page-header">
        <div className="header-content">
          <h1>🔧 {t('resources.title')}</h1>
          <p className="page-subtitle">{t('resources.subtitle')}</p>
        </div>
        {!showForm && (
          <button 
            className="btn-add-new" 
            onClick={() => setShowForm(true)}
          >
            <span className="btn-icon">➕</span>
            {t('resources.addNew')}
          </button>
        )}
      </div>
      
      {error && <div className="error-message">❌ {error}</div>}
      {successMessage && <div className="success-message">✅ {successMessage}</div>}

      <div className="filters-section">
        <div className="search-input-group">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder={t('resources.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
        </div>
        <div className="filter-group">
          <label htmlFor="kind-filter">{t('resources.kind')}:</label>
          <select
            id="kind-filter"
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value)}
          >
            <option value="">{t('resources.allKinds')}</option>
            <option value="crane">🏗️ {t('resources.cranes')}</option>
            <option value="truck">🚚 {t('resources.trucks')}</option>
          </select>
        </div>
        <div className="filter-group">
          <label htmlFor="status-filter">{t('resources.status')}:</label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">{t('resources.allStatus')}</option>
            <option value={ResourceStatus.Active}>🟢 {t('resources.active')}</option>
            <option value={ResourceStatus.Inactive}>🔴 {t('resources.inactive')}</option>
            <option value={ResourceStatus.Maintenance}>🟡 {t('resources.maintenance')}</option>
          </select>
        </div>
        <div className="filter-actions">
          <button className="btn-filter" onClick={handleSearch}>
            {t('resources.applyFilters')}
          </button>
          {(searchTerm || kindFilter || statusFilter) && (
            <button className="btn-reset" onClick={() => { 
              setSearchTerm(''); 
              setKindFilter(''); 
              setStatusFilter(''); 
              loadResources(); 
            }}>
              {t('resources.reset')}
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <div className="resource-form-container">
          <h2>{editingId ? t('resources.editResource') : t('resources.newResource')}</h2>
          <form onSubmit={handleSubmit} className="resource-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="code">{t('resources.code')} *</label>
                <input
                  type="text"
                  id="code"
                  name="code"
                  value={formData.code}
                  onChange={handleInputChange}
                  required
                  disabled={!!editingId}
                  placeholder="e.g., STS_CRANE_01"
                  maxLength={20}
                />
                <small className="field-hint">{t('resources.codeHint')}</small>
              </div>

              <div className="form-group">
                <label htmlFor="description">{t('resources.description')} *</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., Ship-to-Shore Crane 1"
                  maxLength={500}
                  rows={2}
                />
              </div>
            </div>

            {!editingId && (
              <div className="form-group">
                <label>{t('resources.resourceType')} *</label>
                <div className="resource-type-toggle">
                  <label className="type-option">
                    <input
                      type="radio"
                      name="isMovable"
                      checked={!formData.isMovable}
                      onChange={() => handleIsMovableChange(false)}
                    />
                    <span>🏗️ {t('resources.static')} (STS Crane)</span>
                  </label>
                  <label className="type-option">
                    <input
                      type="radio"
                      name="isMovable"
                      checked={formData.isMovable}
                      onChange={() => handleIsMovableChange(true)}
                    />
                    <span>🚚 {t('resources.movable')} (Yard Crane / Truck)</span>
                  </label>
                </div>
              </div>
            )}

            {formData.isMovable && !editingId && (
              <div className="form-group">
                <label htmlFor="movableType">{t('resources.movableType')} *</label>
                <select
                  id="movableType"
                  name="movableType"
                  value={formData.movableType || ''}
                  onChange={handleResourceTypeChange}
                  required
                >
                  <option value="">Select type...</option>
                  <option value="YardCrane">🚡 Yard Crane</option>
                  <option value="Truck">🚚 Truck</option>
                </select>
              </div>
            )}

            <h3>{t('resources.capacity')}</h3>
            <div className="form-row">
              {(!formData.isMovable || formData.movableType === 'YardCrane') && (
                <div className="form-group">
                  <label htmlFor="craneContainersPerHour">{t('resources.craneCapacity')}</label>
                  <input
                    type="number"
                    id="craneContainersPerHour"
                    name="craneContainersPerHour"
                    value={formData.craneContainersPerHour || ''}
                    onChange={handleInputChange}
                    min={1}
                    placeholder="e.g., 35"
                  />
                  <small className="field-hint">{t('resources.craneCapacityHint')}</small>
                </div>
              )}

              {formData.isMovable && formData.movableType === 'Truck' && (
                <>
                  <div className="form-group">
                    <label htmlFor="truckContainersPerTrip">{t('resources.truckCapacity')}</label>
                    <input
                      type="number"
                      id="truckContainersPerTrip"
                      name="truckContainersPerTrip"
                      value={formData.truckContainersPerTrip || ''}
                      onChange={handleInputChange}
                      min={1}
                      placeholder="e.g., 2"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="truckAverageSpeedPerHour">{t('resources.truckSpeed')}</label>
                    <input
                      type="number"
                      id="truckAverageSpeedPerHour"
                      name="truckAverageSpeedPerHour"
                      value={formData.truckAverageSpeedPerHour || ''}
                      onChange={handleInputChange}
                      min={1}
                      placeholder="e.g., 60"
                    />
                    <small className="field-hint">{t('resources.truckSpeedHint')}</small>
                  </div>
                </>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="setupTimeSeconds">{t('resources.setupTime')} *</label>
                <input
                  type="number"
                  id="setupTimeSeconds"
                  name="setupTimeSeconds"
                  value={formData.setupTimeSeconds}
                  onChange={handleInputChange}
                  required
                  min={0}
                  placeholder="e.g., 1800"
                />
                <small className="field-hint">{t('resources.setupTimeHint')}</small>
              </div>
            </div>

            {/* Assigned Dock - only for static resources */}
            {!formData.isMovable && (
              <div className="form-group">
                <label htmlFor="assignedDockId">{t('resources.assignedDock')}</label>
                <select
                  id="assignedDockId"
                  name="assignedDockId"
                  value={formData.assignedDockId || ''}
                  onChange={handleInputChange}
                >
                  <option value="">{t('resources.noDock')}</option>
                  {docks.map((dock) => (
                    <option key={dock.id} value={dock.id}>
                      {dock.dockName} - {dock.dockLocation}
                    </option>
                  ))}
                </select>
                <small className="field-hint">{t('resources.assignedDockHint')}</small>
              </div>
            )}

            <div className="form-group">
              <label>{t('resources.requiredQualifications')}</label>
              <div className="qualifications-list">
                {qualifications.length === 0 ? (
                  <p className="no-qualifications">{t('resources.noQualificationsAvailable')}</p>
                ) : (
                  qualifications.map((qual) => (
                    <label key={qual.code} className="qualification-checkbox">
                      <input
                        type="checkbox"
                        checked={formData.requiredQualificationCodes?.includes(qual.code) || false}
                        onChange={() => handleQualificationToggle(qual.code)}
                      />
                      <span>{qual.code} - {qual.name}</span>
                    </label>
                  ))
                )}
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {editingId ? t('common.update') : t('common.create')}
              </button>
              <button type="button" className="btn-secondary" onClick={handleCancel}>
                {t('common.cancel')}
              </button>
            </div>
          </form>
        </div>
      )}

      {resources.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🏗️</div>
          <h3>{t('resources.noResourcesFound')}</h3>
          <p>{searchTerm || kindFilter || statusFilter ? t('resources.tryDifferentFilters') : t('resources.addFirstResource')}</p>
        </div>
      ) : (
        <div className="resources-grid">
          {resources.map((resource) => (
            <div key={resource.id} className={`resource-card ${ResourceStatusLabels[resource.status]?.toLowerCase() || 'unknown'}`}>
              <div className="card-header">
                <div className="resource-info">
                  <div className="resource-icon">
                    {getResourceIcon(resource.typeName)}
                  </div>
                  <div className="resource-details">
                    <h3 className="resource-code">{resource.code}</h3>
                    <span className="resource-type">{resource.typeName}</span>
                  </div>
                </div>
                <span className={`status-indicator ${ResourceStatusLabels[resource.status]?.toLowerCase() || 'unknown'}`}>
                  {getStatusIcon(resource.status)} {ResourceStatusLabels[resource.status] || 'Unknown'}
                </span>
              </div>

              <div className="card-body">
                <div className="info-row">
                  <span className="info-icon">📝</span>
                  <div className="info-content">
                    <label>{t('resources.description')}</label>
                    <span>{resource.description}</span>
                  </div>
                </div>

                <div className="info-row">
                  <span className="info-icon">⚙️</span>
                  <div className="info-content">
                    <label>{t('resources.capacity')}</label>
                    {resource.craneContainersPerHour && (
                      <span>🏗️ {resource.craneContainersPerHour} containers/hour</span>
                    )}
                    {resource.truckContainersPerTrip && (
                      <span>🚚 {resource.truckContainersPerTrip} containers/trip @ {resource.truckAverageSpeedPerHour} km/h</span>
                    )}
                  </div>
                </div>

                <div className="info-row">
                  <span className="info-icon">⏱️</span>
                  <div className="info-content">
                    <label>{t('resources.setupTime')}</label>
                    <span>{resource.formattedSetupTime}</span>
                  </div>
                </div>

                <div className="info-row">
                  <span className="info-icon">🚢</span>
                  <div className="info-content">
                    <label>{t('resources.assignedDock')}</label>
                    <span>{resource.assignedDockDisplay}</span>
                  </div>
                </div>

                <div className="qualifications-section">
                  <label>🎓 {t('resources.requiredQualifications')}</label>
                  {resource.requiredQualifications.length > 0 ? (
                    <div className="qualifications-list">
                      {resource.requiredQualifications.map(code => (
                        <span key={code} className="qual-badge">
                          {code}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="no-quals">{t('resources.noQualifications')}</p>
                  )}
                </div>
              </div>

              <div className="card-actions">
                <button 
                  className="btn-edit" 
                  onClick={() => handleEdit(resource)}
                >
                  ✏️ {t('resources.edit')}
                </button>
                
                {resource.status === ResourceStatus.Active && (
                  <>
                    <button 
                      className="btn-warning" 
                      onClick={() => handleStatusChange(resource.code, 'maintenance')}
                    >
                      🟡 {t('resources.setMaintenance')}
                    </button>
                    <button 
                      className="btn-danger" 
                      onClick={() => handleStatusChange(resource.code, 'deactivate')}
                    >
                      ⏸️ {t('resources.deactivate')}
                    </button>
                  </>
                )}

                {resource.status === ResourceStatus.Inactive && (
                  <button 
                    className="btn-success" 
                    onClick={() => handleStatusChange(resource.code, 'activate')}
                  >
                    ▶️ {t('resources.activate')}
                  </button>
                )}

                {resource.status === ResourceStatus.Maintenance && (
                  <button 
                    className="btn-success" 
                    onClick={() => handleStatusChange(resource.code, 'activate')}
                  >
                    ▶️ {t('resources.activate')}
                  </button>
                )}
                
                <button 
                  className="btn-delete" 
                  onClick={() => handleDelete(resource.code)}
                >
                  🗑️ {t('resources.delete')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ResourcesPage;
