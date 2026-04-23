import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import './Footer.css';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  const { user } = useAuth();
  const { t } = useTranslation();

  return (
    <footer className="footer" role="contentinfo">
      <span className="footer__brand">Blyp</span>

      <nav className="footer__links" aria-label="Enlaces legales">
        {!user && <Link to="/register">{t('footer.register')}</Link>}
        <Link to="/privacy">{t('footer.privacy')}</Link>
        <Link to="/terms">{t('footer.terms')}</Link>
        <Link to="/cookies">{t('footer.cookies')}</Link>
        <Link to="/contact">{t('footer.contact')}</Link>
      </nav>

      <span className="footer__copy">© {CURRENT_YEAR} Blyp · {t('footer.rights')}</span>
    </footer>
  );
}
