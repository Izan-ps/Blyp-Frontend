import { Link } from 'react-router-dom';
import './Footer.css';

/**
 * Footer — Pie de página público
 * Muestra logo, links de navegación, legales y redes sociales
 */

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="footer" role="contentinfo">
      <div className="container footer__inner">

        {/* Logo + tagline */}
        <div className="footer__brand">
          <Link to="/" aria-label="Blyp - Ir al inicio">
            <img
              src="/Logo-Name.svg"
              alt="Blyp"
              className="footer__logo"
            />
          </Link>
          <p className="footer__tagline">
            Gestión inteligente de tu alimentación.
          </p>
        </div>

        {/* Links */}
        <nav className="footer__links" aria-label="Links del pie de página">
          <div className="footer__links-group">
            <h4 className="footer__links-title">Producto</h4>
            <ul className="footer__links-list">
              <li><Link to="/register">Registrarse</Link></li>
              <li><Link to="/login">Iniciar sesión</Link></li>
            </ul>
          </div>

          <div className="footer__links-group">
            <h4 className="footer__links-title">Legal</h4>
            <ul className="footer__links-list">
              <li><Link to="/privacidad">Privacidad</Link></li>
              <li><Link to="/terminos">Términos de uso</Link></li>
              <li><Link to="/cookies">Cookies</Link></li>
            </ul>
          </div>
        </nav>
      </div>

      {/* Barra inferior */}
      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p className="footer__copyright">
            © {CURRENT_YEAR} Blyp. Todos los derechos reservados.
          </p>
          <p className="footer__made">
            Hecho con 🌿 para reducir el desperdicio alimentario
          </p>
        </div>
      </div>
    </footer>
  );
}
