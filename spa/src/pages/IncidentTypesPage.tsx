import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import incidentTypeService, { IncidentType, CreateIncidentTypeDto } from '@/services/api/incidentTypeService';
import './IncidentTypesPage.css';

const IncidentTypesPage = () => {
  const { t } = useTranslation();
  const [incidentTypes, setIncidentTypes] = useState<IncidentType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('');
  const [parentFilter, setParentFilter] = useState<string>('');
  const [selectedParentFilter, setSelectedParentFilter] = useState<string>('');
  
  const [formData, setFormData] = useState<CreateIncidentTypeDto>({
    code: '',
    name: '',
    description: '',
    severity: 'Minor',
    isParent: true,
    parentIncidentTypeId: undefined,
  });

  useEffect(() => {
    loadIncidentTypes();
  }, []);

  const loadIncidentTypes = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await incidentTypeService.getAllIncidentTypes();
      console.log('📋 Incident Types loaded:', data);
      setIncidentTypes(data);
    } catch (err) {
      setError(t('incidentTypes.errorLoad'));
      console.error('Error loading incident types:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({
        ...prev,
        [name]: checked,
        parentIncidentTypeId: checked ? undefined : prev.parentIncidentTypeId
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value === '' ? undefined : value
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setError(null);
    setSuccessMessage(null);
    
    try {
      if (editingId) {
        // Find the original incident type to check if isParent is changing
        const originalIncidentType = incidentTypes.find(t => t.id === editingId);
        
        // If changing from subtype (isParent: false) to parent (isParent: true)
        if (originalIncidentType && !originalIncidentType.isParent && formData.isParent) {
          // Find all incident types that have this one as their parent
          const childrenIncidentTypes = incidentTypes.filter(
            t => t.parentIncidentTypeId === editingId
          );
          
          // Update each child to remove this parent reference
          for (const child of childrenIncidentTypes) {
            try {
              await incidentTypeService.updateIncidentType(child.id, {
                name: child.name,
                description: child.description,
                severity: child.severity,
                isParent: child.isParent,
                parentIncidentTypeId: undefined // Remove parent reference
              });
              console.log(`✅ Updated child incident type ${child.code} to remove parent reference`);
            } catch (childErr) {
              console.error(`❌ Error updating child incident type ${child.code}:`, childErr);
            }
          }
        }
        
        const updateData = {
          name: formData.name,
          description: formData.description,
          severity: formData.severity,
          isParent: formData.isParent,
          parentIncidentTypeId: formData.parentIncidentTypeId,
          parentIncidentTypeCode: formData.parentIncidentTypeId
              ? incidentTypes.find(t => t.id === formData.parentIncidentTypeId)?.code || undefined
              : undefined,
        };
        await incidentTypeService.updateIncidentType(editingId, updateData);
        
        // Wait for backend to process all changes and update parent codes
        await new Promise(resolve => setTimeout(resolve, 500));
        
        setSuccessMessage(t('incidentTypes.successUpdate', { code: formData.code }));
      } else {
        await incidentTypeService.createIncidentType(formData);
        setSuccessMessage(t('incidentTypes.successCreate', { code: formData.code }));
      }
      
      // Reload data to get updated parent codes and relationships
      await loadIncidentTypes();
      
      setShowForm(false);
      setEditingId(null);
      resetForm();
    } catch (err: any) {
      const errorMessage = err.response?.data?.Message || err.response?.data?.message || 
                          err.message ||
                          (editingId ? t('incidentTypes.errorUpdate') : t('incidentTypes.errorCreate'));
      setError(errorMessage);
    }
  };

  const handleEdit = (incidentType: IncidentType) => {
    console.log('✏️ Editing incident type:', incidentType.code);
    setEditingId(incidentType.id);
    setFormData({
      code: incidentType.code,
      name: incidentType.name,
      description: incidentType.description,
      severity: incidentType.severity,
      isParent: incidentType.isParent,
      parentIncidentTypeId: incidentType.parentIncidentTypeId,
    });
    setShowForm(true);
    setError(null);
  };

  const handleDelete = async (id: string, code: string) => {
    if (!window.confirm(t('incidentTypes.confirmDelete', { code }))) {
      return;
    }

    setError(null);
    setSuccessMessage(null);

    try {
      await incidentTypeService.softDeleteIncidentType(id);
      setSuccessMessage(t('incidentTypes.successDelete', { code }));
      await loadIncidentTypes();
    } catch (err: any) {
      const errorMessage = err.response?.data?.Message || err.response?.data?.message || 
                          t('incidentTypes.errorDelete');
      setError(errorMessage);
    }
  };

  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
      description: '',
      severity: 'Minor',
      isParent: true,
      parentIncidentTypeId: undefined,
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    resetForm();
    setError(null);
    setSuccessMessage(null);
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'Critical':
        return '🔴';
      case 'Major':
        return '🟠';
      case 'Minor':
        return '🟡';
      default:
        return '⚪';
    }
  };

  const getTypeIcon = (isParent: boolean) => {
    return isParent ? '📁' : '📄';
  };

  const filteredIncidentTypes = incidentTypes.filter(type => {
    const matchesSearch = type.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         type.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         type.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeverity = !severityFilter || type.severity === severityFilter;
    const matchesParent = !parentFilter || 
                         (parentFilter === 'parent' && type.isParent) ||
                         (parentFilter === 'child' && !type.isParent);
    const matchesSelectedParent = !selectedParentFilter || type.parentIncidentTypeId === selectedParentFilter;
    
    return matchesSearch && matchesSeverity && matchesParent && matchesSelectedParent;
  });

  const parentTypes = incidentTypes.filter(t => t.isParent);

  if (loading) {
    return <div className="loading">{t('incidentTypes.loading')}</div>;
  }

  return (
    <div className="incident-types-page">
      <div className="page-header">
        <div className="header-content">
          <h1>📋 {t('incidentTypes.title')}</h1>
          <p className="page-subtitle">
            {t('incidentTypes.subtitle')}
          </p>
        </div>
        <button className="btn-add-new" onClick={() => { setShowForm(true); setEditingId(null); resetForm(); }}>
          <span className="btn-icon">➕</span>
          {t('incidentTypes.newButton')}
        </button>
      </div>
      
      {error && <div className="error-message">❌ {error}</div>}
      {successMessage && <div className="success-message">✅ {successMessage}</div>}

      <div className="filters-section">
        <div className="search-input-group">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder={t('incidentTypes.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filters-row">
          <div className="filter-group">
            <label>{t('incidentTypes.severity')}:</label>
            <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)}>
              <option value="">{t('incidentTypes.all')}</option>
              <option value="Minor">{t('incidentTypes.minor')}</option>
              <option value="Major">{t('incidentTypes.major')}</option>
              <option value="Critical">{t('incidentTypes.critical')}</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label>{t('incidentTypes.type')}:</label>
            <select value={parentFilter} onChange={(e) => setParentFilter(e.target.value)}>
              <option value="">{t('incidentTypes.all')}</option>
              <option value="parent">{t('incidentTypes.parentTypes')}</option>
              <option value="child">{t('incidentTypes.subtypes')}</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label>{t('incidentTypes.filterByParent')}:</label>
            <select value={selectedParentFilter} onChange={(e) => setSelectedParentFilter(e.target.value)}>
              <option value="">{t('incidentTypes.allParents')}</option>
              {parentTypes.map(parent => (
                <option key={parent.id} value={parent.id}>
                  {parent.code} - {parent.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="filter-actions">
            <button className="btn-reset" onClick={() => { setSearchTerm(''); setSeverityFilter(''); setParentFilter(''); setSelectedParentFilter(''); }}>
              {t('incidentTypes.reset')}
            </button>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="incident-type-form-container">
          <h2>{editingId ? `✏️ ${t('incidentTypes.editTitle')}` : `➕ ${t('incidentTypes.createTitle')}`}</h2>
          <form className="incident-type-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="code">{t('incidentTypes.code')} *</label>
                <input
                  type="text"
                  id="code"
                  name="code"
                  value={formData.code}
                  onChange={handleInputChange}
                  required
                  disabled={!!editingId}
                  placeholder={t('incidentTypes.codePlaceholder')}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="name">{t('incidentTypes.name')} *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder={t('incidentTypes.namePlaceholder')}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="severity">{t('incidentTypes.severity')} *</label>
                <select
                  id="severity"
                  name="severity"
                  value={formData.severity}
                  onChange={handleInputChange}
                  required
                >
                  <option value="Minor">{t('incidentTypes.minor')}</option>
                  <option value="Major">{t('incidentTypes.major')}</option>
                  <option value="Critical">{t('incidentTypes.critical')}</option>
                </select>
              </div>
            </div>
            
            <div className="form-group">
              <label htmlFor="description">{t('incidentTypes.description')} *</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                placeholder={t('incidentTypes.descriptionPlaceholder')}
                rows={4}
              />
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label className="toggle-group">
                  <input
                    type="checkbox"
                    name="isParent"
                    checked={formData.isParent}
                    onChange={handleInputChange}
                  />
                  <span>{t('incidentTypes.isParentType')}</span>
                </label>
              </div>
              
              {!formData.isParent && (
                <div className="form-group">
                  <label htmlFor="parentIncidentTypeId">{t('incidentTypes.parentType')}</label>
                  <select
                    id="parentIncidentTypeId"
                    name="parentIncidentTypeId"
                    value={formData.parentIncidentTypeId || ''}
                    onChange={handleInputChange}
                  >
                    <option value="">{t('incidentTypes.noneParent')}</option>
                    {parentTypes.map(parent => (
                      <option key={parent.id} value={parent.id}>
                        {parent.code} - {parent.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            
            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {editingId ? t('incidentTypes.updateButton') : t('incidentTypes.createButton')}
              </button>
              <button type="button" className="btn-secondary" onClick={handleCancel}>
                {t('incidentTypes.cancel')}
              </button>
            </div>
          </form>
        </div>
      )}

      {filteredIncidentTypes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>{t('incidentTypes.noResults')}</h3>
          <p>{t('incidentTypes.noResultsHint')}</p>
        </div>
      ) : (
        <div className="incident-types-grid">
          {filteredIncidentTypes.map((type) => (
            <div key={type.id} className={`incident-type-card severity-${type.severity.toLowerCase()}`}>
              <div className="card-header">
                <div className="type-info">
                  <div className="type-icon">{getTypeIcon(type.isParent)}</div>
                  <div className="type-details">
                    <div className="type-title">{type.name}</div>
                    <div className="type-code">{type.code}</div>
                  </div>
                </div>
                <div className="severity-indicator">
                  <span className="severity-icon">{getSeverityIcon(type.severity)}</span>
                  <span className="severity-label">{type.severity}</span>
                </div>
              </div>
              
              <div className="card-body">
                <div className="info-row">
                  <span className="info-icon">📝</span>
                  <div className="info-content">
                    <label>{t('incidentTypes.description')}:</label>
                    <span>{type.description}</span>
                  </div>
                </div>
                
                <div className="info-row">
                  <span className="info-icon">🏷️</span>
                  <div className="info-content">
                    <label>{t('incidentTypes.type')}:</label>
                    <span>{type.isParent ? t('incidentTypes.parentTypeLabel') : t('incidentTypes.subtypeLabel')}</span>
                  </div>
                </div>
                
                {type.parentIncidentTypeCode && (
                  <div className="info-row">
                    <span className="info-icon">⬆️</span>
                    <div className="info-content">
                      <label>{t('incidentTypes.parent')}:</label>
                      <span>{type.parentIncidentTypeCode}</span>
                    </div>
                  </div>
                )}
                
                {type.isParent && (
                  <div className="subtypes-section">
                    <label>{t('incidentTypes.subtypesLabel')}:</label>
                    <div className="subtypes-list">
                      {incidentTypes
                        .filter(sub => sub.parentIncidentTypeId === type.id)
                        .map(sub => (
                          <span key={sub.id} className="subtype-badge">
                            {sub.code}
                          </span>
                        ))}
                      {incidentTypes.filter(sub => sub.parentIncidentTypeId === type.id).length === 0 && (
                        <span className="no-subtypes">{t('incidentTypes.noSubtypes')}</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="card-actions">
                <button className="btn-edit" onClick={() => handleEdit(type)}>
                  ✏️ {t('incidentTypes.edit')}
                </button>
                <button className="btn-delete" onClick={() => handleDelete(type.id, type.code)}>
                  🗑️ {t('incidentTypes.delete')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default IncidentTypesPage;
