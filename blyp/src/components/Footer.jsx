import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Footer.css';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  const { user } = useAuth();

  return (
    <footer className="footer" role="contentinfo">
      <span className="footer__brand">Blyp</span>

      <nav className="footer__links" aria-label="Enlaces legales">
        {!user && <Link to="/register">Registrarse</Link>}
        <Link to="/privacidad">Privacidad</Link>
        <Link to="/terminos">Términos de uso</Link>
        <Link to="/cookies">Cookies</Link>
        <Link to="/contacto">Contacto</Link>
      </nav>

      <span className="footer__copy">© {CURRENT_YEAR} Blyp · Todos los derechos reservados</span>
    </footer>
  );
}
