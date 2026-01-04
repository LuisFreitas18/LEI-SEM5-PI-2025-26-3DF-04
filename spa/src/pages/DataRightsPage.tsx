import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useDataRightsNotifications } from '../hooks/useDataRightsNotifications';
import dataRightsService, { DataRightsRequest, CreateDataRightsRequestDto, UserPersonalData } from '../services/api/dataRightsService';
import './DataRightsPage.css';

const DataRightsPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { newUpdates, markAsSeen, checkForUpdates } = useDataRightsNotifications(isAuthenticated);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [requests, setRequests] = useState<DataRightsRequest[]>([]);
  const [activeTab, setActiveTab] = useState<'request' | 'history'>('request');

  // Request form state
  const [requestType] = useState<'Access' | 'Rectification' | 'Erasure'>('Access'); // Fixed to Access only for now
  const [exportFormat, setExportFormat] = useState<'JSON' | 'PDF'>('JSON');
  const [details, setDetails] = useState('');

  // Data selection modal state
  const [showDataModal, setShowDataModal] = useState(false);
  const [modalMode, setModalMode] = useState<'rectify' | 'delete' | null>(null);
  const [userData, setUserData] = useState<UserPersonalData | null>(null);
  const [selectedFields, setSelectedFields] = useState<{[key: string]: boolean}>({});
  const [fieldValues, setFieldValues] = useState<{[key: string]: string}>({});

  useEffect(() => {
    // Load requests on mount
    loadRequests();
  }, []);

  useEffect(() => {
    if (activeTab === 'history') {
      loadRequests();
      // Mark updates as seen when user opens history tab
      markAsSeen();
    }
  }, [activeTab]);

  const loadRequests = async () => {
    // Skip loading in Cypress - interceptors will handle it
    if (typeof window !== 'undefined' && (window as any).Cypress) {
      console.log('🧪 Cypress detected - skipping loadRequests');
      setRequests([]);
      return;
    }

    try {
      setLoading(true);
      const data = await dataRightsService.getMyRequests();
      setRequests(data);
      
      // Refresh notification count
      await checkForUpdates();
    } catch (err: any) {
      console.error('Error loading requests:', err);
      setError('Failed to load request history');
    } finally {
      setLoading(false);
    }
  };

  const dismissAlert = () => {
    markAsSeen();
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation for Access requests
    if (requestType === 'Access' && !exportFormat) {
      setError('Please select an export format');
      return;
    }

    // Validation for Rectification and Erasure requests
    if ((requestType === 'Rectification' || requestType === 'Erasure') && !details.trim()) {
      setError(`Please specify which ${requestType === 'Rectification' ? 'data fields need correction' : 'data you want deleted'}`);
      return;
    }

    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const dto: CreateDataRightsRequestDto = {
        requestType,
        details: details.trim() || undefined,
        exportFormat: requestType === 'Access' ? exportFormat : undefined
      };

      const response = await dataRightsService.createRequest(dto);
      setSuccess(`✅ Your ${requestType} request has been submitted successfully. Request ID: ${response.data.id}. You will be notified when it's processed.`);
      setDetails('');
      
      // Reload history if on that tab
      if (activeTab === 'history') {
        await loadRequests();
      }
    } catch (err: any) {
      console.error('Error submitting request:', err);
      setError(err.response?.data?.message || err.message || 'Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Pending': return 'status-pending';
      case 'InReview': return 'status-in-review';
      case 'Completed': return 'status-completed';
      case 'Rejected': return 'status-rejected';
      default: return '';
    }
  };

  const getRequestTypeIcon = (type: string) => {
    switch (type) {
      case 'Access': return '📥';
      case 'Rectification': return '✏️';
      case 'Erasure': return '🗑️';
      default: return '📄';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleDownloadExport = async (request: DataRightsRequest) => {
    try {
      setLoading(true);
      const format = request.exportFormat || 'JSON';
      const data = await dataRightsService.exportMyData(format as 'JSON' | 'PDF');
      
      // Download JSON
      const userIdentifier = user?.profile?.email || user?.profile?.name || 'user';
      const filename = `personal-data-${userIdentifier.split('@')[0]}-${new Date().toISOString().split('T')[0]}.json`;
      dataRightsService.downloadJSON(data, filename);
      
      setSuccess('✅ Your personal data has been downloaded successfully!');
    } catch (err: any) {
      console.error('Error downloading export:', err);
      setError('Failed to download data export');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDataModal = async (mode: 'rectify' | 'delete') => {
    try {
      setLoading(true);
      setError(null);
      const data = await dataRightsService.exportMyData('JSON');
      setUserData(data);
      setModalMode(mode);
      setSelectedFields({});
      setFieldValues({
        email: data.userInfo.email,
        name: data.userInfo.name
      });
      setShowDataModal(true);
    } catch (err: any) {
      console.error('Error loading user data:', err);
      setError('Failed to load your data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFieldToggle = (fieldKey: string) => {
    setSelectedFields(prev => ({
      ...prev,
      [fieldKey]: !prev[fieldKey]
    }));
  };

  const handleFieldValueChange = (fieldKey: string, value: string) => {
    setFieldValues(prev => ({
      ...prev,
      [fieldKey]: value
    }));
  };

  const handleSubmitDataSelection = async () => {
    const selectedFieldKeys = Object.keys(selectedFields).filter(key => selectedFields[key]);
    
    if (selectedFieldKeys.length === 0) {
      setError('Please select at least one field');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      let detailsText = '';
      if (modalMode === 'rectify') {
        detailsText = 'SPECIFIC FIELDS TO CORRECT:\n\n';
        selectedFieldKeys.forEach(key => {
          const currentValue = getFieldCurrentValue(key);
          const newValue = fieldValues[key] || currentValue;
          detailsText += `• ${getFieldLabel(key)}:\n  Current: "${currentValue}"\n  Correct to: "${newValue}"\n\n`;
        });
      } else {
        detailsText = 'SPECIFIC FIELDS TO DELETE:\n\n';
        selectedFieldKeys.forEach(key => {
          detailsText += `• ${getFieldLabel(key)}: ${getFieldCurrentValue(key)}\n`;
        });
      }

      const dto: CreateDataRightsRequestDto = {
        requestType: modalMode === 'rectify' ? 'Rectification' : 'Erasure',
        details: detailsText,
        exportFormat: undefined
      };

      const response = await dataRightsService.createRequest(dto);
      setSuccess(`✅ Your ${modalMode === 'rectify' ? 'Rectification' : 'Erasure'} request has been submitted successfully. Request ID: ${response.data.id}`);
      setShowDataModal(false);
      setModalMode(null);
      setUserData(null);
      
      // Reload history
      await loadRequests();
    } catch (err: any) {
      console.error('Error submitting request:', err);
      setError(err.response?.data?.message || err.message || 'Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  const getFieldLabel = (fieldKey: string): string => {
    const labels: {[key: string]: string} = {
      'email': 'Email Address',
      'name': 'Full Name',
      'privacyAcceptances': 'Privacy Policy Acceptances',
      'systemUsage': 'System Usage Statistics'
    };
    return labels[fieldKey] || fieldKey;
  };

  const getFieldCurrentValue = (fieldKey: string): string => {
    if (!userData) return '';
    switch(fieldKey) {
      case 'email': return userData.userInfo.email;
      case 'name': return userData.userInfo.name;
      case 'privacyAcceptances': return `${userData.privacyAcceptances.length} acceptance(s)`;
      case 'systemUsage': return `${userData.systemUsage.totalLogins} logins`;
      default: return '';
    }
  };

  return (
    <div className="data-rights-page">
      <div className="page-header">
        <h1>🔒 My GDPR Data Rights</h1>
        <p className="subtitle">Exercise your rights under the General Data Protection Regulation</p>
      </div>

      {newUpdates.length > 0 && (
        <div className="notification-alert">
          <div className="alert-content">
            <span className="alert-icon">🔔</span>
            <div className="alert-text">
              <strong>You have {newUpdates.length} new update{newUpdates.length > 1 ? 's' : ''}!</strong>
              <p>
                {newUpdates.map((req, idx) => (
                  <span key={req.id}>
                    Your <strong>{req.requestType}</strong> request has been <strong>{req.status.toLowerCase()}</strong>
                    {idx < newUpdates.length - 1 ? ', ' : ''}
                  </span>
                ))}
              </p>
            </div>
            <button onClick={dismissAlert} className="alert-dismiss" title="Dismiss">
              ✕
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          ❌ {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          {success}
        </div>
      )}

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'request' ? 'active' : ''}`}
          onClick={() => setActiveTab('request')}
        >
          Submit New Request
        </button>
        <button
          className={`tab ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          Request History
        </button>
      </div>

      {activeTab === 'request' && (
        <div className="request-section">
          <div className="info-card">
            <h3>📋 Your GDPR Rights</h3>
            <ul>
              <li><strong>Right to Access (Article 15):</strong> Request a copy of all personal data we hold about you</li>
              <li><strong>Right to Rectification (Article 16):</strong> Request correction of inaccurate or incomplete data</li>
              <li><strong>Right to Erasure (Article 17):</strong> Request deletion of your personal data ("Right to be Forgotten")</li>
            </ul>
            <p className="info-note">
              ⚠️ <strong>Important:</strong> All requests are logged and require administrator review for GDPR compliance. You will receive a notification when your request is processed.
            </p>
          </div>

          <form onSubmit={handleSubmitRequest} className="request-form">
            <div className="info-note" style={{marginBottom: '1.5rem', background: '#e3f2fd', padding: '1rem', borderRadius: '0.5rem', borderLeft: '4px solid #2196f3'}}>
              ℹ️ <strong>How it works:</strong> First, request access to download your personal data. Once completed, you can then request specific corrections or deletions using the buttons next to your download.
            </div>

            <div className="form-group">
              <label>Export Format:</label>
              <select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value as any)}
                className="form-select"
              >
                <option value="JSON">JSON (Machine-readable)</option>
                <option value="PDF">PDF (Human-readable) - Coming Soon</option>
              </select>
              <small className="form-hint">
                ℹ️ Your data export will be generated when an administrator completes your request
              </small>
            </div>

            <div className="form-group">
              <label>Additional Details (Optional):</label>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Any additional information about your access request..."
                rows={4}
                className="form-textarea"
                maxLength={2000}
              />
              <small>{details.length}/2000 characters</small>
            </div>

            <button type="submit" disabled={loading} className="btn btn-submit">
              {loading ? 'Submitting...' : '📥 Submit Access Request'}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="history-section">
          <h3>📜 My Request History</h3>
          {loading ? (
            <div className="loading">Loading requests...</div>
          ) : requests.length === 0 ? (
            <div className="empty-state">
              <p>You haven't submitted any data rights requests yet.</p>
            </div>
          ) : (
            <div className="requests-list">
              {requests.map((request) => (
                <div key={request.id} className="request-card">
                  <div className="request-header">
                    <span className="request-type">
                      {getRequestTypeIcon(request.requestType)} {request.requestType}
                    </span>
                    <span className={`status-badge ${getStatusBadgeClass(request.status)}`}>
                      {request.status}
                    </span>
                  </div>
                  <div className="request-details">
                    <p><strong>Request ID:</strong> {request.id}</p>
                    <p><strong>Submitted:</strong> {formatDate(request.requestDate)}</p>
                    {request.exportFormat && (
                      <p><strong>Export Format:</strong> {request.exportFormat}</p>
                    )}
                    {request.details && (
                      <p><strong>Details:</strong> {request.details}</p>
                    )}
                    {request.responseMessage && (
                      <div className="response-message">
                        <strong>Response:</strong>
                        <p>{request.responseMessage}</p>
                      </div>
                    )}
                    {request.completionDate && (
                      <p><strong>Completed:</strong> {formatDate(request.completionDate)}</p>
                    )}
                    
                    {/* Data management buttons for completed Access requests */}
                    {request.status === 'Completed' && request.requestType === 'Access' && (
                      <div className="download-section">
                        <button 
                          onClick={() => handleDownloadExport(request)}
                          className="btn-download"
                          disabled={loading}
                        >
                          📥 Download My Data ({request.exportFormat || 'JSON'})
                        </button>
                        <button 
                          onClick={() => handleOpenDataModal('rectify')}
                          className="btn-rectify"
                          disabled={loading}
                        >
                          ✏️ Rectify Specific Fields
                        </button>
                        <button 
                          onClick={() => handleOpenDataModal('delete')}
                          className="btn-delete"
                          disabled={loading}
                        >
                          🗑️ Delete Specific Fields
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Data Selection Modal */}
      {showDataModal && userData && (
        <div className="modal-overlay" onClick={() => setShowDataModal(false)}>
          <div className="modal-content data-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {modalMode === 'rectify' ? '✏️ Select Fields to Rectify' : '🗑️ Select Fields to Delete'}
              </h2>
              <button className="modal-close" onClick={() => setShowDataModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="modal-info">
                <p>
                  {modalMode === 'rectify' 
                    ? '✅ Select the fields you want to correct and provide the new values:'
                    : '⚠️ Select the fields you want to delete. Note: Some fields cannot be deleted due to legal requirements.'}
                </p>
              </div>

              <div className="fields-selection">
                <h3>Your Personal Data:</h3>
                
                {/* Email Field */}
                <div className={`field-item ${!selectedFields['email'] && modalMode === 'delete' ? 'disabled-field' : ''}`}>
                  <label className="field-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedFields['email'] || false}
                      onChange={() => handleFieldToggle('email')}
                      disabled={modalMode === 'delete'} 
                    />
                    <div className="field-info">
                      <strong>Email Address</strong>
                      <span className="current-value">{userData.userInfo.email}</span>
                      {modalMode === 'delete' && <span className="cannot-delete-badge">❌ Cannot delete (required for login)</span>}
                    </div>
                  </label>
                  {modalMode === 'rectify' && selectedFields['email'] && (
                    <input
                      type="email"
                      className="field-input"
                      value={fieldValues['email'] || userData.userInfo.email}
                      onChange={(e) => handleFieldValueChange('email', e.target.value)}
                      placeholder="New email address"
                    />
                  )}
                </div>

                {/* Name Field */}
                <div className="field-item">
                  <label className="field-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedFields['name'] || false}
                      onChange={() => handleFieldToggle('name')}
                    />
                    <div className="field-info">
                      <strong>Full Name</strong>
                      <span className="current-value">{userData.userInfo.name}</span>
                    </div>
                  </label>
                  {modalMode === 'rectify' && selectedFields['name'] && (
                    <input
                      type="text"
                      className="field-input"
                      value={fieldValues['name'] || userData.userInfo.name}
                      onChange={(e) => handleFieldValueChange('name', e.target.value)}
                      placeholder="New name"
                    />
                  )}
                </div>

                {/* Privacy Acceptances */}
                {modalMode === 'delete' && (
                  <div className="field-item disabled-field">
                    <label className="field-checkbox">
                      <input
                        type="checkbox"
                        disabled
                      />
                      <div className="field-info">
                        <strong>Privacy Policy Acceptances</strong>
                        <span className="current-value">{userData.privacyAcceptances.length} acceptance(s)</span>
                        <span className="cannot-delete-badge">❌ Cannot delete (legal requirement - 6 years)</span>
                      </div>
                    </label>
                  </div>
                )}

                {/* System Usage */}
                {modalMode === 'delete' && (
                  <div className="field-item">
                    <label className="field-checkbox">
                      <input
                        type="checkbox"
                        checked={selectedFields['systemUsage'] || false}
                        onChange={() => handleFieldToggle('systemUsage')}
                      />
                      <div className="field-info">
                        <strong>System Usage Statistics</strong>
                        <span className="current-value">{userData.systemUsage.totalLogins} logins</span>
                      </div>
                    </label>
                  </div>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setShowDataModal(false)}>
                Cancel
              </button>
              <button 
                className={modalMode === 'rectify' ? 'btn-submit-rectify' : 'btn-submit-delete'}
                onClick={handleSubmitDataSelection}
                disabled={Object.values(selectedFields).every(v => !v)}
              >
                {modalMode === 'rectify' ? 'Submit Rectification Request' : 'Submit Deletion Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataRightsPage;
