import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { staffMemberService, qualificationService } from '@/services';
import { StaffMember, CreatingStaffMemberDto, DayOfWeekNames } from '@/types/staffMember.types';
import { Qualification } from '@/types/qualification.types';
import './StaffMembersPage.css';

/**
 * Staff Members Page
 * Displays and manages staff members
 * Aligned with backend API
 */
const StaffMembersPage = () => {
  const { t } = useTranslation();
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [qualifications, setQualifications] = useState<Qualification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  
  const [formData, setFormData] = useState<CreatingStaffMemberDto & { status?: string }>({
    shortName: '',
    email: '',
    phone: '',
    startDay: 1, // Monday
    endDay: 5,   // Friday
    startHour: '09:00:00',
    endHour: '17:00:00',
    qualifications: [],
    status: 'Available',
  });

  useEffect(() => {
    loadStaffMembers();
    loadQualifications();
  }, []);

  const loadStaffMembers = async (filters?: any) => {
    try {
      setLoading(true);
      setError(null);
      const data = await staffMemberService.getAllStaffMembers(filters);
      console.log('📊 Loaded staff members:', data);
      console.log('📊 First member sample:', data[0]);
      setStaffMembers(data);
    } catch (err) {
      setError(t('staffMembers.loadError'));
      console.error('Error loading staff members:', err);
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

  const handleSearch = () => {
    const filters: any = {};
    if (searchTerm.trim()) {
      filters.name = searchTerm;
    }
    if (statusFilter) {
      filters.status = statusFilter;
    }
    loadStaffMembers(Object.keys(filters).length > 0 ? filters : undefined);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('Day') ? parseInt(value) : value
    }));
  };

  const handleQualificationToggle = (code: string) => {
    setFormData(prev => {
      const qualifications = prev.qualifications || [];
      const hasQualification = qualifications.includes(code);
      
      return {
        ...prev,
        qualifications: hasQualification
          ? qualifications.filter(q => q !== code)
          : [...qualifications, code]
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('📝 Submitting form:', formData);
    console.log('🔧 Editing ID:', editingId);
    
    setError(null);
    setSuccessMessage(null);
    
    try {
      if (editingId) {
        // Use PATCH to update all fields including status
        const patchData = {
          id: editingId,
          shortName: formData.shortName,
          email: formData.email,
          phone: formData.phone,
          startDay: formData.startDay,
          endDay: formData.endDay,
          startHour: formData.startHour,
          endHour: formData.endHour,
          status: formData.status,
          qualifications: formData.qualifications,
        };
        console.log('⚙️ Patching staff member:', editingId, patchData);
        const result = await staffMemberService.patchStaffMember(editingId, patchData);
        console.log('✅ Updated successfully:', result);
        setSuccessMessage(t('staffMembers.updateSuccess', { name: result.shortName }));
      } else {
        // Create new staff member
        console.log('➕ Creating staff member:', formData);
        const result = await staffMemberService.createStaffMember(formData);
        console.log('✅ Created successfully:', result);
        setSuccessMessage(t('staffMembers.createSuccess', { name: result.shortName }));
      }
      
      // Reset form and reload data
      setShowForm(false);
      setEditingId(null);
      resetForm();
      await loadStaffMembers();
    } catch (err: any) {
      console.error('❌ Full error:', err);
      console.error('❌ Error response:', err.response);
      console.error('❌ Error data:', err.response?.data);
      
      const errorMessage = err.response?.data?.Message || err.response?.data?.message || 
                          err.message ||
                          t(editingId ? 'staffMembers.updateError' : 'staffMembers.createError');
      setError(errorMessage);
    }
  };

  const handleEdit = (staffMember: StaffMember) => {
    setEditingId(staffMember.id);
    setFormData({
      shortName: staffMember.shortName,
      email: staffMember.email,
      phone: staffMember.phone,
      startDay: getDayIndex(staffMember.startDay),
      endDay: getDayIndex(staffMember.endDay),
      startHour: staffMember.startHour,
      endHour: staffMember.endHour,
      qualifications: staffMember.qualifications.map(q => q.code),
      status: staffMember.status,
    });
    setShowForm(true);
    setError(null);
  };

  const handleDelete = async (id: string, shortName: string) => {
    if (!window.confirm(t('staffMembers.deleteConfirm', { name: shortName }))) {
      return;
    }

    setError(null);
    setSuccessMessage(null);

    try {
      await staffMemberService.deleteStaffMember(id);
      setSuccessMessage(t('staffMembers.deleteSuccess', { name: shortName }));
      await loadStaffMembers();
    } catch (err: any) {
      const errorMessage = err.response?.data?.Message || err.response?.data?.message || 
                          t('staffMembers.deleteError');
      setError(errorMessage);
      console.error('Error deleting staff member:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      shortName: '',
      email: '',
      phone: '',
      startDay: 1,
      endDay: 5,
      startHour: '09:00:00',
      endHour: '17:00:00',
      qualifications: [],
      status: 'Available',
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    resetForm();
    setError(null);
    setSuccessMessage(null);
  };

  const formatTime = (timeString: string) => {
    // Convert "HH:mm:ss" to "HH:mm"
    return timeString.substring(0, 5);
  };

  // Convert day string to number (backend sends "Monday" but we need index)
  const getDayIndex = (day: string | number): number => {
    if (typeof day === 'number') return day;
    return DayOfWeekNames.findIndex(d => d === day);
  };

  if (loading) {
    return <div className="loading">{t('common.loading')}</div>;
  }

  return (
    <div className="staff-members-page">
      <div className="page-header">
        <div className="header-content">
          <h1>👷 {t('staffMembers.title')}</h1>
          <p className="page-subtitle">{t('staffMembers.subtitle')}</p>
        </div>
        {!showForm && (
          <button 
            className="btn-add-new" 
            onClick={() => setShowForm(true)}
          >
            <span className="btn-icon">➕</span>
            {t('staffMembers.addNew')}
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
            placeholder={t('staffMembers.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
        </div>
        <div className="filter-group">
          <label htmlFor="status-filter">{t('staffMembers.status')}:</label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">{t('staffMembers.allStatus')}</option>
            <option value="Available">✅ {t('staffMembers.available')}</option>
            <option value="Unavailable">⏸️ {t('staffMembers.unavailable')}</option>
            <option value="Inactive">❌ {t('staffMembers.inactive')}</option>
          </select>
        </div>
        <div className="filter-actions">
          <button className="btn-filter" onClick={handleSearch}>
            {t('staffMembers.applyFilters')}
          </button>
          {(searchTerm || statusFilter) && (
            <button className="btn-reset" onClick={() => { 
              setSearchTerm(''); 
              setStatusFilter(''); 
              loadStaffMembers(); 
            }}>
              {t('staffMembers.reset')}
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <div className="staff-member-form-container">
          <h2>{editingId ? t('staffMembers.editMember') : t('staffMembers.newMember')}</h2>
          <form onSubmit={handleSubmit} className="staff-member-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="shortName">{t('staffMembers.shortName')} *</label>
                <input
                  type="text"
                  id="shortName"
                  name="shortName"
                  value={formData.shortName}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., John Doe"
                  maxLength={100}
                />
                <small className="field-hint">{t('staffMembers.shortNameHint')}</small>
              </div>

              <div className="form-group">
                <label htmlFor="email">{t('staffMembers.email')} *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., john.doe@example.com"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="phone">{t('staffMembers.phone')} *</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., +351 912 345 678"
                />
              </div>

              {editingId && (
                <div className="form-group">
                  <label htmlFor="status">{t('staffMembers.status')} *</label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="Available">✅ {t('staffMembers.available')}</option>
                    <option value="Unavailable">⏸️ {t('staffMembers.unavailable')}</option>
                    <option value="Inactive">❌ {t('staffMembers.inactive')}</option>
                  </select>
                </div>
              )}
            </div>

            <h3>{t('staffMembers.operationalWindow')}</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="startDay">{t('staffMembers.startDay')} *</label>
                <select
                  id="startDay"
                  name="startDay"
                  value={formData.startDay}
                  onChange={handleInputChange}
                  required
                >
                  {DayOfWeekNames.map((day, index) => (
                    <option key={index} value={index}>{t(`staffMembers.days.${day.toLowerCase()}`)}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="endDay">{t('staffMembers.endDay')} *</label>
                <select
                  id="endDay"
                  name="endDay"
                  value={formData.endDay}
                  onChange={handleInputChange}
                  required
                >
                  {DayOfWeekNames.map((day, index) => (
                    <option key={index} value={index}>{t(`staffMembers.days.${day.toLowerCase()}`)}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="startHour">{t('staffMembers.startHour')} *</label>
                <input
                  type="time"
                  id="startHour"
                  name="startHour"
                  value={formatTime(formData.startHour)}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    startHour: e.target.value + ':00'
                  }))}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="endHour">{t('staffMembers.endHour')} *</label>
                <input
                  type="time"
                  id="endHour"
                  name="endHour"
                  value={formatTime(formData.endHour)}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    endHour: e.target.value + ':00'
                  }))}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>{t('staffMembers.qualifications')}</label>
              <div className="qualifications-list">
                {qualifications.length === 0 ? (
                  <p className="no-qualifications">{t('staffMembers.noQualificationsAvailable')}</p>
                ) : (
                  qualifications.map((qual) => (
                    <label key={qual.code} className="qualification-checkbox">
                      <input
                        type="checkbox"
                        checked={formData.qualifications?.includes(qual.code) || false}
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
                {editingId ? t('common.update') : t('common.create')} {t('staffMembers.member')}
              </button>
              <button type="button" className="btn-secondary" onClick={handleCancel}>
                {t('common.cancel')}
              </button>
            </div>
          </form>
        </div>
      )}

      {staffMembers.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👤</div>
          <h3>{t('staffMembers.noMembersFound')}</h3>
          <p>{searchTerm || statusFilter ? t('staffMembers.tryDifferentFilters') : t('staffMembers.addFirstMember')}</p>
        </div>
      ) : (
        <div className="staff-members-grid">
          {staffMembers.map((member) => (
            <div key={member.id} className={`staff-card ${member.status.toLowerCase()}`}>
              <div className="card-header">
                <div className="member-info">
                  <div className="member-avatar">
                    {member.shortName.charAt(0).toUpperCase()}
                  </div>
                  <div className="member-details">
                    <h3 className="member-name">{member.shortName}</h3>
                  </div>
                </div>
                <span className={`status-indicator ${member.status.toLowerCase()}`}>
                  {member.status === 'Available' ? '🟢' : member.status === 'Unavailable' ? '⏸️' : '🔴'} {t(`staffMembers.${member.status.toLowerCase()}`)}
                </span>
              </div>

              <div className="card-body">
                <div className="info-row">
                  <span className="info-icon">📧</span>
                  <div className="info-content">
                    <label>{t('staffMembers.email')}</label>
                    <span>{member.email}</span>
                  </div>
                </div>

                <div className="info-row">
                  <span className="info-icon">📱</span>
                  <div className="info-content">
                    <label>{t('staffMembers.phone')}</label>
                    <span>{member.phone}</span>
                  </div>
                </div>

                <div className="info-row">
                  <span className="info-icon">📅</span>
                  <div className="info-content">
                    <label>{t('staffMembers.workDays')}</label>
                    <span>
                      {member.startDay !== undefined && member.endDay !== undefined 
                        ? `${t(`staffMembers.days.${DayOfWeekNames[getDayIndex(member.startDay)].toLowerCase()}`)} - ${t(`staffMembers.days.${DayOfWeekNames[getDayIndex(member.endDay)].toLowerCase()}`)}`
                        : 'N/A'}
                    </span>
                    <span className="work-hours">
                      🕐 {member.startHour ? formatTime(member.startHour) : 'N/A'} - {member.endHour ? formatTime(member.endHour) : 'N/A'}
                    </span>
                  </div>
                </div>

                <div className="qualifications-section">
                  <label>🎓 {t('staffMembers.qualifications')}</label>
                  {member.qualifications.length > 0 ? (
                    <div className="qualifications-list">
                      {member.qualifications.map(q => (
                        <span key={q.code} className="qual-badge" title={q.name}>
                          {q.code}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="no-quals">{t('staffMembers.noQualifications')}</p>
                  )}
                </div>
              </div>

              <div className="card-actions">
                <button 
                  className="btn-edit" 
                  onClick={() => handleEdit(member)}
                >
                  ✏️ {t('staffMembers.edit')}
                </button>
                <button 
                  className="btn-delete" 
                  onClick={() => handleDelete(member.id, member.shortName)}
                >
                  🗑️ {t('staffMembers.delete')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StaffMembersPage;
