import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useDataRightsNotifications } from '../hooks/useDataRightsNotifications';
import dataRightsService, { DataRightsRequest, CreateDataRightsRequestDto } from '../services/api/dataRightsService';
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
  const [requestType, setRequestType] = useState<'Access' | 'Rectification' | 'Erasure'>('Access');
  const [exportFormat, setExportFormat] = useState<'JSON' | 'PDF'>('JSON');
  const [details, setDetails] = useState('');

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
    
    if (requestType === 'Access' && !exportFormat) {
      setError('Please select an export format');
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
            <div className="form-group">
              <label>Select Your Request Type:</label>
              <div className="radio-group">
                <label className="radio-option">
                  <input
                    type="radio"
                    value="Access"
                    checked={requestType === 'Access'}
                    onChange={(e) => setRequestType(e.target.value as any)}
                  />
                  <span>📥 Access - Download my personal data</span>
                </label>
                <label className="radio-option">
                  <input
                    type="radio"
                    value="Rectification"
                    checked={requestType === 'Rectification'}
                    onChange={(e) => setRequestType(e.target.value as any)}
                  />
                  <span>✏️ Rectification - Correct my data</span>
                </label>
                <label className="radio-option">
                  <input
                    type="radio"
                    value="Erasure"
                    checked={requestType === 'Erasure'}
                    onChange={(e) => setRequestType(e.target.value as any)}
                  />
                  <span>🗑️ Erasure - Delete my data</span>
                </label>
              </div>
            </div>

            {requestType === 'Access' && (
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
            )}

            <div className="form-group">
              <label>Additional Details (Optional):</label>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={
                  requestType === 'Rectification'
                    ? 'Describe what data needs to be corrected and the correct values...'
                    : requestType === 'Erasure'
                    ? 'Specify which data you want deleted and the reason...'
                    : 'Add any additional information about your request...'
                }
                rows={4}
                className="form-textarea"
                maxLength={2000}
              />
              <small>{details.length}/2000 characters</small>
            </div>

            <button type="submit" disabled={loading} className="btn btn-submit">
              {loading ? 'Submitting...' : `Submit ${requestType} Request`}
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
                    
                    {/* Download button for completed Access requests */}
                    {request.status === 'Completed' && request.requestType === 'Access' && (
                      <div className="download-section">
                        <button 
                          onClick={() => handleDownloadExport(request)}
                          className="btn-download"
                          disabled={loading}
                        >
                          📥 Download My Data ({request.exportFormat || 'JSON'})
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
    </div>
  );
};

export default DataRightsPage;
