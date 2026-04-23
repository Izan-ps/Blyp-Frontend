import { NavLink, Link } from 'react-router-dom';
import { Lock, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavItems } from '../hooks/useNavItems';
import './MobilePageHeader.css';

export default function MobilePageHeader({ title, navOpen, setNavOpen }) {
  const { user } = useAuth();
  const isPro = user?.isPro ?? false;
  const navItems = useNavItems();

  return (
    <div className={`mobile-page-header${navOpen ? ' mobile-page-header--nav-open' : ''}`}>
      <div className="mobile-page-header__brand">
        <Link to="/dashboard" className="mobile-page-header__logo-link">
          <img
            src={isPro ? '/Blyp-Pro-Icon.svg' : '/Blyp-Normal-Icon.svg'}
            alt="Blyp"
            className="mobile-page-header__logo"
          />
        </Link>
        <span className="mobile-page-header__title">{title}</span>
      </div>

      <nav className={`mobile-page-header__nav${navOpen ? ' mobile-page-header__nav--open' : ''}`}>
        {navItems.map(({ to, icon: Icon, label, pro }) => {
          const locked = pro && !isPro;
          return (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `mobile-nav__link${isActive ? ' mobile-nav__link--active' : ''}${locked ? ' mobile-nav__link--locked' : ''}`
              }
              onClick={locked ? e => e.preventDefault() : () => setNavOpen(false)}
            >
              <Icon size={16} strokeWidth={1.5} />
              <span>{label}</span>
              {locked && <Lock size={10} className="mobile-nav__lock" />}
            </NavLink>
          );
        })}
      </nav>

      <button
        className="mobile-page-header__hamburger"
        onClick={() => setNavOpen(v => !v)}
        aria-label={navOpen ? 'Cerrar navegación' : 'Abrir navegación'}
      >
        {navOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
      </button>
    </div>
  );
}
