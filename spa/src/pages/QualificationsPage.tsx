import { useState, useEffect } from 'react';
import { qualificationService } from '@/services';
import { Qualification, CreatingQualificationDto } from '@/types/qualification.types';
import './QualificationsPage.css';

/**
 * Qualifications Page
 * Displays and manages qualifications
 * Aligned with backend API
 */
const QualificationsPage = () => {
  const [qualifications, setQualifications] = useState<Qualification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState<CreatingQualificationDto>({
    code: '',
    name: '',
  });

  useEffect(() => {
    loadQualifications();
  }, []);

  const loadQualifications = async (search?: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await qualificationService.getAllQualifications(search);
      setQualifications(data);
    } catch (err) {
      setError('Failed to load qualifications. Please try again later.');
      console.error('Error loading qualifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (searchTerm.trim()) {
      loadQualifications(searchTerm);
    } else {
      loadQualifications();
    }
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
        // Update existing qualification
        console.log('⚙️ Updating qualification:', editingCode, formData);
        const result = await qualificationService.updateQualification(editingCode, formData);
        console.log('✅ Updated successfully:', result);
        setSuccessMessage(`Qualification "${result.code}" updated successfully!`);
      } else {
        // Create new qualification
        console.log('➕ Creating qualification:', formData);
        const result = await qualificationService.createQualification(formData);
        console.log('✅ Created successfully:', result);
        setSuccessMessage(`Qualification "${result.code}" created successfully!`);
      }
      
      // Reset form and reload data
      setShowForm(false);
      setEditingCode(null);
      resetForm();
      await loadQualifications();
    } catch (err: any) {
      console.error('❌ Full error:', err);
      console.error('❌ Error response:', err.response);
      console.error('❌ Error data:', err.response?.data);
      
      const errorMessage = err.response?.data?.Message || err.response?.data?.message || 
                          err.message ||
                          `Failed to ${editingCode ? 'update' : 'create'} qualification.`;
      setError(errorMessage);
    }
  };

  const handleEdit = (qualification: Qualification) => {
    setEditingCode(qualification.code);
    setFormData({
      code: qualification.code,
      name: qualification.name,
    });
    setShowForm(true);
    setError(null);
  };

  const handleDelete = async (code: string) => {
    if (!window.confirm(`Are you sure you want to delete qualification "${code}"?`)) {
      return;
    }

    setError(null);
    setSuccessMessage(null);

    try {
      await qualificationService.deleteQualification(code);
      setSuccessMessage(`Qualification "${code}" deleted successfully!`);
      await loadQualifications();
    } catch (err: any) {
      const errorMessage = err.response?.data?.Message || err.response?.data?.message || 
                          'Failed to delete qualification.';
      setError(errorMessage);
      console.error('Error deleting qualification:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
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
    return <div className="loading">Loading qualifications...</div>;
  }

  return (
    <div className="qualifications-page">
      <h1>🎓 Qualifications Management</h1>
      
      {error && <div className="error-message">{error}</div>}
      {successMessage && <div className="success-message">{successMessage}</div>}

      <div className="qualifications-header">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search qualifications..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button className="btn-search" onClick={handleSearch}>
            Search
          </button>
          {searchTerm && (
            <button className="btn-clear" onClick={() => { setSearchTerm(''); loadQualifications(); }}>
              Clear
            </button>
          )}
        </div>
        {!showForm && (
          <button 
            className="btn-primary" 
            onClick={() => setShowForm(true)}
          >
            Add New Qualification
          </button>
        )}
      </div>

      {showForm && (
        <div className="qualification-form-container">
          <h2>{editingCode ? 'Edit Qualification' : 'New Qualification'}</h2>
          <form onSubmit={handleSubmit} className="qualification-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="code">Code *</label>
                <input
                  type="text"
                  id="code"
                  name="code"
                  value={formData.code}
                  onChange={handleInputChange}
                  required
                  disabled={!!editingCode}
                  placeholder="e.g., CRANE-OP (max 15 chars, alphanumeric)"
                  maxLength={15}
                  pattern="[A-Za-z0-9_-]+"
                  title="Only letters, numbers, underscores, and hyphens allowed"
                />
                <small className="field-hint">
                  Alphanumeric only (letters, numbers, -, _). Max 15 characters. Will be converted to uppercase.
                </small>
              </div>

              <div className="form-group">
                <label htmlFor="name">Name *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., Crane Operator License"
                  maxLength={150}
                />
                <small className="field-hint">Max 150 characters</small>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {editingCode ? 'Update' : 'Create'} Qualification
              </button>
              <button type="button" className="btn-secondary" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {qualifications.length === 0 ? (
        <div className="empty-state">
          <p>No qualifications found. {searchTerm ? 'Try a different search term.' : 'Add your first qualification to get started.'}</p>
        </div>
      ) : (
        <div className="qualifications-table">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {qualifications.map((qualification) => (
                <tr key={qualification.code}>
                  <td><strong>{qualification.code}</strong></td>
                  <td>{qualification.name}</td>
                  <td>
                    <button 
                      className="btn-small" 
                      onClick={() => handleEdit(qualification)}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn-small btn-danger" 
                      onClick={() => handleDelete(qualification.code)}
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

export default QualificationsPage;
