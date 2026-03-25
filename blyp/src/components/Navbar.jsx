import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Navbar.css';

/**
 * Navbar — usuario NO autenticado (versión pública)
 * Props:
 *   isAuthenticated: bool (por ahora false, en el futuro vendrá del contexto)
 */
export default function Navbar({ isAuthenticated = false }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`} role="banner">
      <nav className="navbar__inner container" aria-label="Navegación principal">

        {/* Logo */}
        <Link to="/" className="navbar__logo" aria-label="Blyp - Ir al inicio">
          <img
            src="/logo-full.svg"
            alt="Blyp"
            className="navbar__logo-img navbar__logo-img--full"
          />
          <img
            src="/Logo-Icon.svg"
            alt="Blyp"
            className="navbar__logo-img navbar__logo-img--icon"
          />
        </Link>

        {/* Botones desktop */}
        <div className="navbar__actions">
          <Link to="/login" className="btn-secondary btn--sm">
            Iniciar sesión
          </Link>
          <Link to="/register" className="btn-primary btn--sm">
            Registrarse
          </Link>
        </div>

        {/* Botón hamburguesa mobile */}
        <button
          className={`navbar__hamburger ${menuOpen ? 'navbar__hamburger--open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>
      </nav>

      {/* Menú mobile */}
      <div className={`navbar__mobile-menu ${menuOpen ? 'navbar__mobile-menu--open' : ''}`} aria-hidden={!menuOpen}>
        <div className="navbar__mobile-actions">
          <Link to="/login" className="btn-secondary" onClick={() => setMenuOpen(false)}>
            Iniciar sesión
          </Link>
          <Link to="/register" className="btn-primary" onClick={() => setMenuOpen(false)}>
            Registrarse
          </Link>
        </div>
      </div>
    </header>
  );
}
