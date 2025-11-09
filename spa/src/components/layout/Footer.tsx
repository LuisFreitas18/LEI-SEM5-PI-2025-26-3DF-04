import { useTranslation } from 'react-i18next';
import './Footer.css';

/**
 * Footer Component
 * Application footer with copyright information
 */
const Footer = () => {
  const { t } = useTranslation();
  
  return (
    <footer className="footer">
      <div className="footer-container">
        <p>{t('footer.copyright')} Team04-3DF</p>
      </div>
    </footer>
  );
};

export default Footer;
