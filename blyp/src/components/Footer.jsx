import { Link } from 'react-router-dom';
import './Footer.css';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="footer" role="contentinfo">
      <div className="footer__inner">

        {/* Logo + tagline */}
        <div className="footer__brand">
          <Link to="/" aria-label="Blyp - Inicio" className="footer__logo-text">
            Blyp
          </Link>
          <p className="footer__tagline">
            Gestión inteligente de tu alimentación.<br />Sin esfuerzo, sin desperdicio.
          </p>
        </div>

        {/* Links */}
        <div className="footer__links">
          <div className="footer__col">
            <span className="footer__col-title">Producto</span>
            <ul className="footer__col-list">
              <li><Link to="/register">Registrarse</Link></li>
              <li><Link to="/login">Iniciar sesión</Link></li>
            </ul>
          </div>
          <div className="footer__col">
            <span className="footer__col-title">Legal</span>
            <ul className="footer__col-list">
              <li><Link to="/privacidad">Privacidad</Link></li>
              <li><Link to="/terminos">Términos de uso</Link></li>
              <li><Link to="/cookies">Cookies</Link></li>
            </ul>
          </div>
        </div>

      </div>

      {/* Barra inferior */}
      <div className="footer__bar">
        <p>© {CURRENT_YEAR} Blyp. Todos los derechos reservados.</p>
        <p>Hecho para reducir el desperdicio alimentario</p>
      </div>
    </footer>
  );
}