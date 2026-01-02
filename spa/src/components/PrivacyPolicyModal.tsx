import React, { useEffect, useState } from 'react';
import privacyPolicyService, { PrivacyPolicyDto } from '../services/api/privacyPolicyService';
import './PrivacyPolicyModal.css';
import ReactMarkdown from 'react-markdown';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ isOpen, onClose }) => {
  const [policy, setPolicy] = useState<PrivacyPolicyDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      loadPolicy();
    }
  }, [isOpen]);

  const loadPolicy = async () => {
    try {
      setLoading(true);
      const data = await privacyPolicyService.getCurrentPolicy();
      setPolicy(data);
    } catch (error) {
      console.error('Error loading privacy policy:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="privacy-modal-overlay" onClick={onClose}>
      <div className="privacy-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="privacy-modal-header">
          <h2>Privacy Policy</h2>
          <button className="close-button" onClick={onClose}>&times;</button>
        </div>
        
        <div className="privacy-modal-body">
          {loading ? (
            <div className="loading-spinner">Loading...</div>
          ) : policy ? (
            <>
              <div className="policy-metadata">
                <span><strong>Version:</strong> {policy.version}</span>
                <span><strong>Effective Date:</strong> {new Date(policy.effectiveDate).toLocaleDateString()}</span>
              </div>
              <div className="policy-content">
                <ReactMarkdown>{policy.content}</ReactMarkdown>
              </div>
            </>
          ) : (
            <p>No privacy policy available.</p>
          )}
        </div>
        
        <div className="privacy-modal-footer">
          <button className="btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyModal;
