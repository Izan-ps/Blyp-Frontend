import { Link } from 'react-router-dom';
import './Footer.css';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="footer" role="contentinfo">
      <span className="footer__brand">Blyp</span>

      <nav className="footer__links" aria-label="Enlaces legales">
        <Link to="/register">Registrarse</Link>
        <Link to="/privacidad">Privacidad</Link>
        <Link to="/terminos">Términos de uso</Link>
        <Link to="/cookies">Cookies</Link>
        <Link to="/contacto">Contacto</Link>
      </nav>

      <span className="footer__copy">© {CURRENT_YEAR} Blyp · Todos los derechos reservados</span>
    </footer>
  );
}
