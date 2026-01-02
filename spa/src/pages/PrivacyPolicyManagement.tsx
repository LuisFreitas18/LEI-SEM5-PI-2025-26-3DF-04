import React, { useEffect, useState } from 'react';
import privacyPolicyService, { PrivacyPolicyDto, CreatePrivacyPolicyDto } from '../services/api/privacyPolicyService';
import { useAuth } from '../contexts/AuthContext';
import './PrivacyPolicyManagement.css';
import ReactMarkdown from 'react-markdown';

const PrivacyPolicyManagement: React.FC = () => {
  const { user, hasRole } = useAuth();
  const [policies, setPolicies] = useState<PrivacyPolicyDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState<PrivacyPolicyDto | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [newPolicy, setNewPolicy] = useState<CreatePrivacyPolicyDto>({
    version: '',
    content: '',
    effectiveDate: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    if (hasRole('Administrator')) {
      loadPolicies();
    }
  }, [hasRole]);

  const loadPolicies = async () => {
    try {
      setLoading(true);
      const data = await privacyPolicyService.getHistory();
      setPolicies(data);
    } catch (error) {
      console.error('Error loading policies:', error);
      setError('Failed to load privacy policies');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newPolicy.version || !newPolicy.content || !newPolicy.effectiveDate) {
      setError('All fields are required');
      return;
    }

    if (newPolicy.content.length < 100) {
      setError('Policy content must be at least 100 characters');
      return;
    }

    try {
      setCreating(true);
      setError(null);
      await privacyPolicyService.createPolicy(newPolicy);
      setSuccess('Privacy policy created successfully!');
      setShowCreateModal(false);
      setNewPolicy({
        version: '',
        content: '',
        effectiveDate: new Date().toISOString().split('T')[0]
      });
      loadPolicies();
      
      setTimeout(() => setSuccess(null), 3000);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to create privacy policy');
    } finally {
      setCreating(false);
    }
  };

  if (!hasRole('Administrator')) {
    return (
      <div className="privacy-management-page">
        <div className="access-denied">
          <h2>⚠️ Access Denied</h2>
          <p>Only administrators can manage privacy policies.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="privacy-management-page">
      <div className="page-header">
        <div>
          <h1>🔒 Privacy Policy Management</h1>
          <p className="subtitle">US 4.5.1 - Manage GDPR Privacy Policies</p>
        </div>
        <button className="btn-create" onClick={() => setShowCreateModal(true)}>
          + Create New Policy
        </button>
      </div>

      {success && (
        <div className="success-message">
          ✓ {success}
        </div>
      )}

      {error && !showCreateModal && (
        <div className="error-message">
          ✗ {error}
        </div>
      )}

      {loading ? (
        <div className="loading">Loading policies...</div>
      ) : (
        <div className="policies-list">
          {policies.length === 0 ? (
            <div className="no-policies">
              <p>No privacy policies found. Create the first one!</p>
            </div>
          ) : (
            policies.map(policy => (
              <div key={policy.id} className={`policy-card ${policy.isActive ? 'active' : ''}`}>
                <div className="policy-card-header">
                  <div>
                    <h3>Version {policy.version}</h3>
                    {policy.isActive && <span className="active-badge">ACTIVE</span>}
                  </div>
                  <button 
                    className="btn-view" 
                    onClick={() => setSelectedPolicy(policy)}
                  >
                    View
                  </button>
                </div>
                <div className="policy-card-meta">
                  <span>📅 Effective: {new Date(policy.effectiveDate).toLocaleDateString()}</span>
                  <span>👤 Created by: {policy.createdBy}</span>
                  <span>🕒 {new Date(policy.createdAt).toLocaleString()}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Privacy Policy</h2>
              <button className="close-btn" onClick={() => setShowCreateModal(false)}>&times;</button>
            </div>
            
            <form onSubmit={handleCreate} className="modal-body">
              {error && <div className="error-message">{error}</div>}
              
              <div className="form-group">
                <label>Version *</label>
                <input
                  type="text"
                  value={newPolicy.version}
                  onChange={(e) => setNewPolicy({ ...newPolicy, version: e.target.value })}
                  placeholder="e.g., 2.0"
                  required
                />
              </div>

              <div className="form-group">
                <label>Effective Date *</label>
                <input
                  type="date"
                  value={newPolicy.effectiveDate}
                  onChange={(e) => setNewPolicy({ ...newPolicy, effectiveDate: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Content (Markdown format) *</label>
                <textarea
                  value={newPolicy.content}
                  onChange={(e) => setNewPolicy({ ...newPolicy, content: e.target.value })}
                  placeholder="# Privacy Policy

## 1. Introduction
..."
                  rows={15}
                  required
                />
                <small>Minimum 100 characters. Use Markdown formatting.</small>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={creating}>
                  {creating ? 'Creating...' : 'Create Policy'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedPolicy && (
        <div className="modal-overlay" onClick={() => setSelectedPolicy(null)}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>Privacy Policy v{selectedPolicy.version}</h2>
                {selectedPolicy.isActive && <span className="active-badge">ACTIVE</span>}
              </div>
              <button className="close-btn" onClick={() => setSelectedPolicy(null)}>&times;</button>
            </div>
            
            <div className="modal-body">
              <div className="policy-metadata">
                <span><strong>Effective Date:</strong> {new Date(selectedPolicy.effectiveDate).toLocaleDateString()}</span>
                <span><strong>Created By:</strong> {selectedPolicy.createdBy}</span>
                <span><strong>Created At:</strong> {new Date(selectedPolicy.createdAt).toLocaleString()}</span>
              </div>
              <div className="policy-content-preview">
                <ReactMarkdown>{selectedPolicy.content}</ReactMarkdown>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setSelectedPolicy(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrivacyPolicyManagement;
