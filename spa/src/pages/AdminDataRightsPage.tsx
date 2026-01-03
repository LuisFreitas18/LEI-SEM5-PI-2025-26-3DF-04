import React, { useState, useEffect } from 'react';
import { DataRightsRequest } from '../types/dataRights';
import dataRightsService from '../services/api/dataRightsService';
import './AdminDataRightsPage.css';

const AdminDataRightsPage: React.FC = () => {
  const [requests, setRequests] = useState<DataRightsRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedRequest, setSelectedRequest] = useState<DataRightsRequest | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalAction, setModalAction] = useState<'complete' | 'reject' | null>(null);
  const [responseText, setResponseText] = useState('');

  useEffect(() => {
    loadAllRequests();
  }, []);

  const loadAllRequests = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await dataRightsService.getAllRequests();
      setRequests(data);
    } catch (err: any) {
      setError(err.message || 'Error loading requests');
      console.error('Error loading requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsInReview = async (requestId: string) => {
    try {
      await dataRightsService.markAsInReview(requestId);
      await loadAllRequests();
    } catch (err: any) {
      alert(`Error: ${err.message || 'Failed to mark as in review'}`);
    }
  };

  const openModal = (request: DataRightsRequest, action: 'complete' | 'reject') => {
    setSelectedRequest(request);
    setModalAction(action);
    setResponseText('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedRequest(null);
    setModalAction(null);
    setResponseText('');
  };

  const handleSubmitModal = async () => {
    if (!selectedRequest || !modalAction || !responseText.trim()) {
      alert('Please provide a response message or reason');
      return;
    }

    try {
      if (modalAction === 'complete') {
        await dataRightsService.completeRequest(selectedRequest.id, responseText);
      } else {
        await dataRightsService.rejectRequest(selectedRequest.id, responseText);
      }
      await loadAllRequests();
      closeModal();
    } catch (err: any) {
      alert(`Error: ${err.message || 'Failed to process request'}`);
    }
  };

  const filteredRequests = filterStatus === 'all' 
    ? requests 
    : requests.filter(r => r.status.toLowerCase() === filterStatus.toLowerCase());

  const getStatusBadgeClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return 'status-pending';
      case 'inreview': return 'status-in-review';
      case 'completed': return 'status-completed';
      case 'rejected': return 'status-rejected';
      default: return '';
    }
  };

  const getRequestTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'access': return '📥';
      case 'rectification': return '✏️';
      case 'erasure': return '🗑️';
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

  return (
    <div className="admin-data-rights-page">
      <div className="page-header">
        <h1>🛡️ GDPR Data Rights Management</h1>
        <p>Process user requests for access, rectification, and erasure of personal data</p>
      </div>

      {/* Filter Tabs */}
      <div className="filter-tabs">
        <button 
          className={filterStatus === 'all' ? 'active' : ''} 
          onClick={() => setFilterStatus('all')}
        >
          All ({requests.length})
        </button>
        <button 
          className={filterStatus === 'pending' ? 'active' : ''} 
          onClick={() => setFilterStatus('pending')}
        >
          Pending ({requests.filter(r => r.status.toLowerCase() === 'pending').length})
        </button>
        <button 
          className={filterStatus === 'inreview' ? 'active' : ''} 
          onClick={() => setFilterStatus('inreview')}
        >
          In Review ({requests.filter(r => r.status.toLowerCase() === 'inreview').length})
        </button>
        <button 
          className={filterStatus === 'completed' ? 'active' : ''} 
          onClick={() => setFilterStatus('completed')}
        >
          Completed ({requests.filter(r => r.status.toLowerCase() === 'completed').length})
        </button>
        <button 
          className={filterStatus === 'rejected' ? 'active' : ''} 
          onClick={() => setFilterStatus('rejected')}
        >
          Rejected ({requests.filter(r => r.status.toLowerCase() === 'rejected').length})
        </button>
      </div>

      {loading && <div className="loading">Loading requests...</div>}
      {error && <div className="error-message">{error}</div>}

      {/* Requests Table */}
      {!loading && filteredRequests.length === 0 && (
        <div className="no-requests">No requests found</div>
      )}

      {!loading && filteredRequests.length > 0 && (
        <div className="requests-table-container">
          <table className="requests-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>User</th>
                <th>Request ID</th>
                <th>Status</th>
                <th>Submitted</th>
                <th>Details</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map(request => (
                <tr key={request.id}>
                  <td>
                    <span className="request-type">
                      {getRequestTypeIcon(request.requestType)} {request.requestType}
                    </span>
                  </td>
                  <td className="user-cell">
                    <div className="user-email">{request.userEmail}</div>
                    <div className="user-id-small">{request.userExternalId.substring(0, 20)}...</div>
                  </td>
                  <td className="request-id-cell">
                    <code>{request.id.substring(0, 13)}...</code>
                  </td>
                  <td>
                    <span className={`status-badge ${getStatusBadgeClass(request.status)}`}>
                      {request.status}
                    </span>
                  </td>
                  <td>{formatDate(request.requestDate)}</td>
                  <td className="details-cell">
                    {request.details ? (
                      <span title={request.details}>
                        {request.details.substring(0, 50)}
                        {request.details.length > 50 ? '...' : ''}
                      </span>
                    ) : (
                      <em className="no-details">No details</em>
                    )}
                    {request.exportFormat && (
                      <div className="export-format">Format: {request.exportFormat}</div>
                    )}
                  </td>
                  <td className="actions-cell">
                    {request.status.toLowerCase() === 'pending' && (
                      <>
                        <button 
                          className="btn-review"
                          onClick={() => handleMarkAsInReview(request.id)}
                          title="Mark as In Review"
                        >
                          🔍 Review
                        </button>
                        <button 
                          className="btn-complete"
                          onClick={() => openModal(request, 'complete')}
                          title="Complete Request"
                        >
                          ✅ Complete
                        </button>
                        <button 
                          className="btn-reject"
                          onClick={() => openModal(request, 'reject')}
                          title="Reject Request"
                        >
                          ❌ Reject
                        </button>
                      </>
                    )}
                    {request.status.toLowerCase() === 'inreview' && (
                      <>
                        <button 
                          className="btn-complete"
                          onClick={() => openModal(request, 'complete')}
                          title="Complete Request"
                        >
                          ✅ Complete
                        </button>
                        <button 
                          className="btn-reject"
                          onClick={() => openModal(request, 'reject')}
                          title="Reject Request"
                        >
                          ❌ Reject
                        </button>
                      </>
                    )}
                    {(request.status.toLowerCase() === 'completed' || request.status.toLowerCase() === 'rejected') && (
                      <div className="response-info">
                        <strong>Response:</strong>
                        <div>{request.responseMessage || 'No response message'}</div>
                        {request.completionDate && (
                          <div className="completion-date">
                            Completed: {formatDate(request.completionDate)}
                          </div>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal for Complete/Reject */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {modalAction === 'complete' ? '✅ Complete Request' : '❌ Reject Request'}
              </h2>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
            <div className="modal-body">
              {selectedRequest && (
                <>
                  <div className="modal-request-info">
                    <p><strong>Request Type:</strong> {getRequestTypeIcon(selectedRequest.requestType)} {selectedRequest.requestType}</p>
                    <p><strong>User:</strong> {selectedRequest.userEmail}</p>
                    <p><strong>Details:</strong> {selectedRequest.details || 'No details provided'}</p>
                  </div>
                  <div className="form-group">
                    <label>
                      {modalAction === 'complete' ? 'Response Message' : 'Rejection Reason'} *
                    </label>
                    <textarea
                      value={responseText}
                      onChange={(e) => setResponseText(e.target.value)}
                      placeholder={modalAction === 'complete' 
                        ? 'Enter your response to the user...' 
                        : 'Enter the reason for rejection...'}
                      rows={6}
                      maxLength={2000}
                    />
                    <div className="char-count">{responseText.length}/2000</div>
                  </div>
                </>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeModal}>Cancel</button>
              <button 
                className={modalAction === 'complete' ? 'btn-submit-complete' : 'btn-submit-reject'}
                onClick={handleSubmitModal}
                disabled={!responseText.trim()}
              >
                {modalAction === 'complete' ? 'Complete Request' : 'Reject Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDataRightsPage;
