import React, { useEffect, useState } from 'react';
import privacyPolicyService, { PolicyAcceptanceStatusDto, PrivacyPolicyDto } from '../services/api/privacyPolicyService';
import './PrivacyPolicyAcceptance.css';
import ReactMarkdown from 'react-markdown';

interface PrivacyPolicyAcceptanceProps {
  onAccepted: () => void;
}

const PrivacyPolicyAcceptance: React.FC<PrivacyPolicyAcceptanceProps> = ({ onAccepted }) => {
  const [needsAcceptance, setNeedsAcceptance] = useState(false);
  const [policy, setPolicy] = useState<PrivacyPolicyDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    console.log('🔍 PrivacyPolicyAcceptance mounted - checking acceptance status...');
    checkAcceptanceStatus();
  }, []); // Run on mount

  const checkAcceptanceStatus = async () => {
    try {
      setLoading(true);
      const status: PolicyAcceptanceStatusDto = await privacyPolicyService.checkAcceptance();
      
      console.log('📋 Acceptance status:', status);
      
      if (!status.hasAccepted && status.activePolicyId) {
        console.log('⚠️ User needs to accept policy:', status.activePolicyVersion);
        setNeedsAcceptance(true);
        const policyData = await privacyPolicyService.getCurrentPolicy();
        setPolicy(policyData);
      } else {
        console.log('✅ User has accepted current policy');
        onAccepted();
      }
    } catch (error: any) {
      console.error('❌ Error checking acceptance:', error);
      setError('Failed to load privacy policy. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const element = e.currentTarget;
    const isScrolledToBottom = element.scrollHeight - element.scrollTop <= element.clientHeight + 50;
    if (isScrolledToBottom && !hasScrolled) {
      setHasScrolled(true);
    }
  };

  const handleAccept = async () => {
    if (!policy || !hasScrolled) return;

    try {
      setAccepting(true);
      setError(null);
      await privacyPolicyService.acceptPolicy(policy.id);
      onAccepted();
    } catch (error: any) {
      console.error('Error accepting policy:', error);
      setError(error.response?.data?.message || 'Failed to accept privacy policy. Please try again.');
    } finally {
      setAccepting(false);
    }
  };

  if (!needsAcceptance) return null;

  return (
    <div className="policy-acceptance-overlay">
      <div className="policy-acceptance-modal">
        <div className="policy-acceptance-header">
          <h2>🔒 Privacy Policy Update Required</h2>
          <p>Please read and accept our updated Privacy Policy to continue using the system.</p>
        </div>

        {loading ? (
          <div className="loading-content">
            <div className="spinner"></div>
            <p>Loading privacy policy...</p>
          </div>
        ) : error ? (
          <div className="error-content">
            <p>{error}</p>
            <button onClick={checkAcceptanceStatus} className="btn-retry">
              Retry
            </button>
          </div>
        ) : policy ? (
          <>
            <div className="policy-acceptance-body" onScroll={handleScroll}>
              <div className="policy-metadata">
                <span><strong>Version:</strong> {policy.version}</span>
                <span><strong>Effective Date:</strong> {new Date(policy.effectiveDate).toLocaleDateString()}</span>
              </div>
              <div className="policy-content">
                <ReactMarkdown>{policy.content}</ReactMarkdown>
              </div>
            </div>

            <div className="policy-acceptance-footer">
              {!hasScrolled && (
                <p className="scroll-notice">⬇️ Please scroll to the bottom to enable acceptance</p>
              )}
              {error && <p className="error-message">{error}</p>}
              <button
                onClick={handleAccept}
                disabled={!hasScrolled || accepting}
                className={`btn-accept ${!hasScrolled ? 'disabled' : ''}`}
              >
                {accepting ? 'Processing...' : '✓ I Accept the Privacy Policy'}
              </button>
              <p className="acceptance-note">
                By clicking accept, you acknowledge that you have read and agree to this Privacy Policy.
              </p>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default PrivacyPolicyAcceptance;
