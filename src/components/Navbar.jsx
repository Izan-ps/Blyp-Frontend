import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Sun, Moon, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import './Navbar.css';

const SEGMENTS = 6;

export default function Navbar() {
  const { isAuth } = useAuth();
  const { t } = useTranslation();
  const { theme, toggle: toggleTheme, colorblind, toggleColorblind } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSegment, setActiveSegment] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(scrollTop > 20);
      const progress = docHeight > 0 ? scrollTop / docHeight : 0;
      setActiveSegment(Math.ceil(progress * SEGMENTS));
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`} role="banner">
      <nav className="navbar__inner container" aria-label="Navegación principal">

        {/* Logo */}
        <Link to={isAuth ? '/dashboard' : '/'} className="navbar__logo" aria-label="Blyp - Ir al inicio">
          <img src="/logo-full.svg" alt="Blyp" className="navbar__logo-img navbar__logo-img--full" />
          <img src="/Logo-Icon.svg" alt="Blyp" className="navbar__logo-img navbar__logo-img--icon" />
        </Link>

        {/* Botones desktop + iconos de tema */}
        {!isAuth && (
          <div className="navbar__actions">
            <Link to="/login" className="btn-secondary btn--sm">{t('nav.login')}</Link>
            <Link to="/register" className="btn-primary btn--sm">{t('nav.register')}</Link>
            <div className="navbar__theme-icons">
              <button
                className={`navbar__theme-btn${theme === 'dark' ? ' navbar__theme-btn--active' : ''}`}
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}
              >
                {theme === 'dark' ? <Sun size={18} strokeWidth={1.5} /> : <Moon size={18} strokeWidth={1.5} />}
              </button>
              <button
                className={`navbar__theme-btn${colorblind ? ' navbar__theme-btn--active' : ''}`}
                onClick={toggleColorblind}
                aria-label={colorblind ? 'Desactivar modo daltónico' : 'Activar modo daltónico'}
              >
                {colorblind ? <EyeOff size={18} strokeWidth={1.5} /> : <Eye size={18} strokeWidth={1.5} />}
              </button>
            </div>
          </div>
        )}

        {/* Hamburguesa mobile */}
        {!isAuth && (
          <button
            className={`navbar__hamburger ${menuOpen ? 'navbar__hamburger--open' : ''}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuOpen}
          >
            <span /><span /><span />
          </button>
        )}
      </nav>

      {/* Menú mobile */}
      {!isAuth && (
        <div className={`navbar__mobile-menu ${menuOpen ? 'navbar__mobile-menu--open' : ''}`} aria-hidden={!menuOpen}>
          <div className="navbar__mobile-actions">
            <Link to="/login" className="btn-secondary" onClick={() => setMenuOpen(false)}>{t('nav.login')}</Link>
            <Link to="/register" className="btn-primary" onClick={() => setMenuOpen(false)}>{t('nav.register')}</Link>
          </div>
        </div>
      )}

      {/* Iconos flotantes — solo mobile */}
      <div className="navbar__theme-float">
        <button
          className={`navbar__theme-float-btn${theme === 'dark' ? ' navbar__theme-float-btn--active' : ''}`}
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}
        >
          {theme === 'dark' ? <Sun size={18} strokeWidth={1.5} /> : <Moon size={18} strokeWidth={1.5} />}
        </button>
        <button
          className={`navbar__theme-float-btn${colorblind ? ' navbar__theme-float-btn--active' : ''}`}
          onClick={toggleColorblind}
          aria-label={colorblind ? 'Desactivar modo daltónico' : 'Activar modo daltónico'}
        >
          {colorblind ? <EyeOff size={18} strokeWidth={1.5} /> : <Eye size={18} strokeWidth={1.5} />}
        </button>
      </div>

      {/* Barra de progreso por segmentos */}
      <div className="navbar__progress-bar" aria-hidden="true">
        {Array.from({ length: SEGMENTS }).map((_, i) => (
          <div
            key={i}
            className={`navbar__progress-segment ${i < activeSegment ? 'navbar__progress-segment--active' : ''}`}
          />
        ))}
      </div>
    </header>
  );
}
