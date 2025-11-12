import { useState, useEffect } from 'react';
import { storageAreaService } from '@/services';
import { StorageArea, CreatingStorageAreaWithDocksDto, StorageTypeEnum, Dock } from '@/types/storageArea.types';
import { useTranslation } from 'react-i18next';
import './StorageAreasPage.css';

/**
 * StorageAreas Page
 * Displays and manages storageAreas
 * Aligned with backend API
 */



const StorageAreasPage = () => {
  const { t } = useTranslation();

  const [storageAreas, setStorageAreas] = useState<StorageArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [searchTerm] = useState('');
  const [searchFilters, setSearchFilters] = useState({
    areaId: '',
  });
  const [showStorageTypeModal, setShowStorageTypeModal] = useState(false);
  const [showDocksModal, setShowDocksModal] = useState(false);
  const [docks, setDocks] = useState<Dock[]>([]);
  const [formData, setFormData] = useState<CreatingStorageAreaWithDocksDto>({
    areaId: '',
    maxCapacityTEU: 0,
    currentOccupancyTEU: 0,
    location: '',
    storageType: StorageTypeEnum.Yard,
    dockIds: [],
  });

  useEffect(() => {
    loadStorageAreas();
    loadDocks();
  }, []);

  const loadDocks = async () => {
    try {
      const docks = await storageAreaService.getAllDocks();
      setDocks(docks);
    } catch (err) {
      console.error('Error loading storageArea types:', err);
    }
  };

  const loadStorageAreas = async (filters?: { areaId?: string }) => {
    try {
      setLoading(true);
      setError(null);
      const data = await storageAreaService.getAllStorageAreas(filters);
      setStorageAreas(data);
    } catch (err) {
      setError(t('storageAreas.failedToLoadStorageAreas'));
      console.error('Error loading storageAreas:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    // Create filters for non-empty fields
    const filters: any = {};
    if (searchFilters.areaId.trim()) filters.areaId = searchFilters.areaId.trim();

    // If there are no filters, load all storageAreas
    if (Object.keys(filters).length === 0) {
      loadStorageAreas();
    } else {
      loadStorageAreas(filters);
    }
  };

  const handleClearSearch = () => {
    setSearchFilters({ areaId: '' });
    loadStorageAreas();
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

    // Validações
    if (!formData.storageType) {
      setError(t('storageAreas.errorStorageTypeRequired'));
      return;
    }

    const maxCapacity = Number(formData.maxCapacityTEU);
    const currentOccupancy = Number(formData.currentOccupancyTEU);

    if (maxCapacity < 0) {
      setError(t('storageAreas.errorMaxCapacityNegative'));
      return;
    }

    if (currentOccupancy < 0) {
      setError(t('storageAreas.errorOccupancyNegative'));
      return;
    }

    if (currentOccupancy > maxCapacity) {
      setError(t('storageAreas.errorOccupancyExceedsCapacity'));
      return;
    }

    try {
      if (editingCode) {
        // Update existing storageArea
        console.log('⚙️ Updating storageArea:', editingCode, formData);
        const result = await storageAreaService.updateStorageArea(editingCode, formData);
        console.log('✅ Updated successfully:', result);
        setSuccessMessage(`StorageArea "${result.areaId}" updated successfully!`);
      } else {
        // Create new storageArea
        console.log('➕ Creating storageArea:', formData);
        const result = await storageAreaService.createStorageArea(formData);
        console.log('✅ Created successfully:', result);
        setSuccessMessage(`StorageArea "${result.areaId}" created successfully!`);
      }

      // Reset form and reload data
      setShowForm(false);
      setEditingCode(null);
      resetForm();
      await loadStorageAreas();
    } catch (err: any) {
      console.error('❌ Full error:', err);
      console.error('❌ Error response:', err.response);
      console.error('❌ Error data:', err.response?.data);

      const errorMessage = err.response?.data?.Message || err.response?.data?.message ||
        err.message ||
        `Failed to ${editingCode ? 'update' : 'create'} storageArea.`;
      setError(errorMessage);
    }
  };

  const handleEdit = (storageArea: StorageArea) => {
//    console.log('📝 Editing storage area:', storageArea);
//    console.log('🚢 Storage area docks:', storageArea.docks);
    
    // Extract dock IDs and handle both string and object formats
    const dockIds = storageArea.docks ? storageArea.docks.map(d => {
      // Handle if id is an object with a 'value' property
      const id = typeof d.id === 'object' && (d.id as any)?.value ? (d.id as any).value : d.id;
      return id;
    }) : [];
    
//    console.log('🔑 Extracted dock IDs:', dockIds);
    
    setEditingCode(storageArea.id);
    setFormData({
      areaId: storageArea.areaId,
      maxCapacityTEU: storageArea.maxCapacityTEU,
      currentOccupancyTEU: storageArea.currentOccupancyTEU,
      location: storageArea.location,
      storageType: storageArea.storageType,
      dockIds: dockIds,
    });
    setShowForm(true);
    setError(null);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete storageArea "${name}"?`)) {
      return;
    }

    setError(null);
    setSuccessMessage(null);

    try {
      await storageAreaService.deleteStorageArea(id);
      setSuccessMessage(`StorageArea "${name}" deleted successfully!`);
      await loadStorageAreas();
    } catch (err: any) {
      const errorMessage = err.response?.data?.Message || err.response?.data?.message ||
        'Failed to delete storageArea.';
      setError(errorMessage);
      console.error('Error deleting storageArea:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      areaId: '',
      maxCapacityTEU: 0,
      currentOccupancyTEU: 0,
      location: '',
      storageType: StorageTypeEnum.Yard,
      dockIds: [],
    });
  };

  const getDockName = (id: string | any) => {
    // Handle if id is an object with a 'value' property
    const actualId = typeof id === 'object' && id?.value ? id.value : id;
//    console.log('Original ID:', id, 'Actual ID:', actualId);
    
    const dock = docks.find(d => d.id === actualId);
    return dock ? dock.dockName : `Not found (${actualId})`;
  };

  const getStorageTypeName = () => {
    if (formData.storageType === StorageTypeEnum.Yard) return 'Yard';
    if (formData.storageType === StorageTypeEnum.Warehouse) return 'Warehouse';
    return 'Yard';
  };

  const handleDockToggle = (dockId: string) => {
    setFormData(prev => {
      const currentDockIds = prev.dockIds || [];
      const isSelected = currentDockIds.includes(dockId);
      
      if (isSelected) {
        // Remove dock
        return {
          ...prev,
          dockIds: currentDockIds.filter(id => id !== dockId)
        };
      } else {
        // Add dock
        return {
          ...prev,
          dockIds: [...currentDockIds, dockId]
        };
      }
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
    return <div className="loading">Loading storageAreas...</div>;
  }

  return (
    <div className="storageAreas-page">
      <div className="page-header">
        <h1>📦 {t('storageAreas.title')}</h1>
      </div>

      {error && <div className="error-message">{error}</div>}
      {successMessage && <div className="success-message">{successMessage}</div>}

      <div className="storageAreas-header">
        <div className="search-section">
          <div className="search-section-header">
            <h3>{t('storageAreas.searchStorageAreas')}</h3>
            {!showForm && (
              <button
                className="btn-primary"
                onClick={() => setShowForm(true)}
              >
                + {t('storageAreas.addNew')}
              </button>
            )}
          </div>

          <div className="search-filters">
            <div className="filter-group">
              <label htmlFor="search-areaId">{t('storageAreas.areaId')}</label>
              <input
                type="text"
                id="search-areaId"
                placeholder={t('storageAreas.searchByAreaId')}
                value={searchFilters.areaId}
                onChange={(e) => handleFilterChange('areaId', e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
          </div>

          <div className="search-actions">
            <button className="btn-search" onClick={handleSearch}>
              {t('storageAreas.search')}
            </button>
            {(searchFilters.areaId) && (
              <button className="btn-clear" onClick={handleClearSearch}>
                {t('storageAreas.clearAll')}
              </button>
            )}
          </div>
        </div>
      </div>

      {showForm && (
        <div className="storageArea-form-container">
            <h2 style={{ color: '#00c3ff' }}>{editingCode ? t('storageAreas.editStorageArea') : t('storageAreas.newStorageArea')}</h2>
            <form onSubmit={handleSubmit} className="storageArea-form">
              
              {/* ===== TOP ROW: Area ID, Max Capacity TEU, Current Occupancy TEU ===== */}
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="areaId">{t('storageAreas.areaId')} *</label>
                  <input
                    type="text"
                    id="areaId"
                    name="areaId"
                    value={formData.areaId}
                    onChange={handleInputChange}
                    required
                    placeholder={t('storageAreas.areaIdPlaceholder')}
                    maxLength={50}
                  />
                  <small className="field-hint">{t('storageAreas.areaIdHint')}</small>
                </div>

                <div className="form-group">
                  <label htmlFor="maxCapacityTEU">{t('storageAreas.maxCapacityTEU')} *</label>
                  <input
                    type="text"
                    id="maxCapacityTEU"
                    name="maxCapacityTEU"
                    value={formData.maxCapacityTEU}
                    onChange={handleInputChange}
                    required
                    placeholder={t('storageAreas.maxCapacityTEUPlaceholder')}
                    title={t('storageAreas.maxCapacityTEUHint')}
                  />
                  <small className="field-hint">{t('storageAreas.maxCapacityTEUHint')}</small>
                </div>

                <div className="form-group">
                  <label htmlFor="currentOccupancyTEU">{t('storageAreas.currentOccupancyTEU')} *</label>
                  <input
                    type="text"
                    id="currentOccupancyTEU"
                    name="currentOccupancyTEU"
                    value={formData.currentOccupancyTEU}
                    onChange={handleInputChange}
                    required
                    placeholder={t('storageAreas.currentOccupancyTEUPlaceholder')}
                  />
                  <small className="field-hint">{t('storageAreas.currentOccupancyTEUHint')}</small>
                </div>
              </div>

              {/* ===== BOTTOM ROW: Location, Storage Type, Docks ===== */}
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="location">{t('storageAreas.location')} *</label>
                  <input
                    type="text"
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    required
                    placeholder={t('storageAreas.locationPlaceholder')}
                  />
                  <small className="field-hint">{t('storageAreas.locationHint')}</small>
                </div>

                <div className="form-group">
                  <label htmlFor="storageType">{t('storageAreas.storageType')} *</label>
                  <div className="list-input-container">
                    <div 
                      className="list-display" 
                      style={{ cursor: 'not-allowed', opacity: 0.7 }}
                    >
                      <span className="selected-text">
                        {getStorageTypeName()}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn-small"
                      onClick={() => setShowStorageTypeModal(true)}
                    >
                      {t('storageAreas.selectType')}
                    </button>
                  </div>
                  <small className="field-hint">{t('storageAreas.storageTypeHint')}</small>
                </div>

                {/* Docks Multi-Select */}
                <div className="form-group">
                  <label htmlFor="docks">{t('storageAreas.docks')}</label>
                  <div className="list-input-container">
                    <div 
                      className="list-display" 
                      style={{ cursor: 'not-allowed', opacity: 0.7 }}
                    >
                      <span className={!formData.dockIds || formData.dockIds.length === 0 ? 'placeholder-text' : 'count-text'}>
                        {!formData.dockIds || formData.dockIds.length === 0 
                          ? t('storageAreas.noDocks')
                          : `${formData.dockIds.length} dock(s) selected`
                        }
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn-small"
                      onClick={() => setShowDocksModal(true)}
                    >
                      {t('storageAreas.selectDocks')}
                    </button>
                  </div>
                  <small className="field-hint">{t('storageAreas.docksHint')}</small>
                </div>

              </div>

              {/* ===== MODALS ===== */}

              {/* Docks Multi-Select Modal */}
              {showDocksModal && (
                <div className="modal-overlay" onClick={() => setShowDocksModal(false)}>
                  <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                    <h3>{t('storageAreas.selectDocks')}</h3>
                    
                    {docks.length === 0 ? (
                      <p className="empty-list">{t('storageAreas.noDocksAvailable')}</p>
                    ) : (
                      <div className="docks-checkbox-list">
                        {docks.map((dock) => {
                          // Extract dock ID (handle object format)
                          const dockId = typeof dock.id === 'object' && (dock.id as any)?.value 
                            ? (dock.id as any).value 
                            : dock.id;
                          
                          const isChecked = formData.dockIds?.includes(dockId) || false;
                          
                          /*
                          console.log('🔍 Dock checkbox:', {
                            dockName: dock.dockName,
                            rawDockId: dock.id,
                            extractedDockId: dockId,
                            formDataDockIds: formData.dockIds,
                            isChecked
                          });
                          */
                          
                          return (
                            <label key={dockId} className="checkbox-item">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleDockToggle(dockId)}
                              />
                              <div className="checkbox-content">
                                <strong>🚢 {dock.dockName}</strong>
                                <p>{dock.docklocation} • Length: {dock.length}m • Depth: {dock.depth}m</p>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    )}

                    <div className="modal-summary">
                      <strong>{t('storageAreas.selectedDocks')}: {formData.dockIds?.length || 0}</strong>
                      {formData.dockIds && formData.dockIds.length > 0 && (
                        <div className="selected-items">
                          {formData.dockIds.map((id, idx) => (
                            <span key={typeof id === 'string' ? id : `dock-${idx}`} className="selected-chip">
                              {getDockName(id)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="modal-actions">
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => setShowDocksModal(false)}
                      >
                        {t('common.done')}
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setShowDocksModal(false)}
                      >
                        {t('common.close')}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Storage Type Modal */}
              {showStorageTypeModal && (
                <div className="modal-overlay" onClick={() => setShowStorageTypeModal(false)}>
                  <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                    <h3>{t('storageAreas.selectStorageType')}</h3>
                    <div className="vessel-type-list">
                      <ul>
                        <li
                          className={formData.storageType === StorageTypeEnum.Yard ? 'selected' : ''}
                          onClick={() => {
                            setFormData(prev => ({ ...prev, storageType: StorageTypeEnum.Yard }));
                            setShowStorageTypeModal(false);
                          }}
                        >
                          <strong>🏗️ Yard</strong>
                          <p>{t('storageAreas.yardDescription')}</p>
                        </li>
                        <li
                          className={formData.storageType === StorageTypeEnum.Warehouse ? 'selected' : ''}
                          onClick={() => {
                            setFormData(prev => ({ ...prev, storageType: StorageTypeEnum.Warehouse }));
                            setShowStorageTypeModal(false);
                          }}
                        >
                          <strong>🏭 Warehouse</strong>
                          <p>{t('storageAreas.warehouseDescription')}</p>
                        </li>
                      </ul>
                    </div>
                    <div className="modal-actions">
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setShowStorageTypeModal(false)}
                      >
                        {t('common.close')}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Form Actions */}
              <div className="form-actions">
                <button type="submit" className="btn-primary">
                  {editingCode ? t('common.update') : t('common.create')} StorageArea
                </button>
                <button type="button" className="btn-secondary" onClick={handleCancel}>
                  {t('common.cancel')}
                </button>
              </div>
          </form>
        </div>
      )}

      {storageAreas.length === 0 ? (
          <div className="empty-state">
            <p>{t('storageAreas.noStorageAreasFound')} {searchTerm ? t('storageAreas.tryDifferentSearch') : t('storageAreas.addFirstStorageArea')}</p>
          </div>
        ) : (
          <div className="storageAreas-table">
            <table>
              <thead>
                <tr>
                  <th>{t('storageAreas.areaId')}</th>
                  <th>{t('storageAreas.maxCapacityTEU')}</th>
                  <th>{t('storageAreas.currentOccupancyTEU')}</th>
                  <th>{t('storageAreas.location')}</th>
                  <th>{t('storageAreas.storageType')}</th>
                  <th>{t('storageAreas.docks')}</th>
                  <th>{t('storageAreas.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {storageAreas.map((storageArea) => (
                  <tr key={storageArea.areaId}>
                    <td><strong>{storageArea.areaId}</strong></td>
                    <td>{storageArea.maxCapacityTEU}</td>
                    <td>{storageArea.currentOccupancyTEU}</td>
                    <td>{storageArea.location}</td>
                    <td>{storageArea.storageType}</td>
                    <td>
                      {storageArea.docks && storageArea.docks.length > 0 ? (
                        <div className="docks-badge-container">
                          <span className="docks-badge">
                            {storageArea.docks.length} dock(s)
                          </span>
                          <div className="docks-tooltip">
                            <div className="docks-tooltip-header">
                              <strong>Associated Docks ({storageArea.docks.length})</strong>
                            </div>
                            <div className="docks-tooltip-list">
                              {storageArea.docks.map((dock, idx) => {
                                // Extract ID safely (handle object format)
                                const dockId = typeof dock.id === 'object' && (dock.id as any)?.value 
                                  ? (dock.id as any).value 
                                  : dock.id;
                                return (
                                  <div key={dockId || `dock-${idx}`} className="dock-item">
                                    <span className="dock-number">{idx + 1}.</span>
                                    <div className="dock-details">
                                      <strong>{dock.dockName}</strong>
                                      <small>{dock.docklocation} • {dock.length}m × {dock.depth}m</small>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <em>{t('storageAreas.noDocksAssigned')}</em>
                      )}
                    </td>
                    <td>
                      <button
                        className="btn-small"
                        onClick={() => handleEdit(storageArea)}
                      >
                        {t('common.edit')}
                      </button>
                      <button
                        className="btn-small btn-danger"
                        onClick={() => handleDelete(storageArea.id, storageArea.areaId)}
                      >
                        {t('common.delete')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="summary">
          {t('storageAreas.totalStorageAreas', { count: storageAreas.length })}
        </div>
    </div>
  );
};

export default StorageAreasPage;
