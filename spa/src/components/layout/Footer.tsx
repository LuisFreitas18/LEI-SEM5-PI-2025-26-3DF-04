import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import PrivacyPolicyModal from '../PrivacyPolicyModal';
import './Footer.css';

/**
 * Footer Component
 * Application footer with copyright information and privacy policy link
 * US 4.5.1
 */
const Footer = () => {
  const { t } = useTranslation();
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false);
  
  return (
    <>
      <footer className="footer">
        <div className="footer-container">
          <p>{t('footer.copyright')} Team04-3DF</p>
          <button 
            className="privacy-policy-link" 
            onClick={() => setShowPrivacyPolicy(true)}
          >
            Privacy Policy
          </button>
        </div>
      </footer>
      
      <PrivacyPolicyModal 
        isOpen={showPrivacyPolicy} 
        onClose={() => setShowPrivacyPolicy(false)} 
      />
    </>
  );
};

export default Footer;
