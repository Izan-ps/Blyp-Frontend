import { NavLink } from 'react-router-dom';
import {
  Home, Refrigerator, ClipboardList,
  Wallet, ChefHat, UserCircle, Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './AppNav.css';

const NAV_ITEMS = [
  { to: '/dashboard', icon: Home, label: 'Inicio'     },
  { to: '/nevera',    icon: Refrigerator,    label: 'Mi Nevera'  },
  { to: '/listas',    icon: ClipboardList,   label: 'Mis Listas' },
  { to: '/gastos',    icon: Wallet,          label: 'Mis Gastos', pro: true },
  { to: '/recetas',   icon: ChefHat,         label: 'Recetas',    pro: true },
  { to: '/cuenta',    icon: UserCircle,      label: 'Mi Cuenta'  },
];

export default function AppNav({ isOpen = false, onClose = () => {} }) {
  const { user } = useAuth();
  const isPro = user?.isPro ?? false;

  const navContent = (
    <nav className={`app-nav ${isOpen ? 'app-nav--open' : ''}`} aria-label="Navegación de la app">

      {/* Logo */}
      <div className="app-nav__logo">
        <img
          src={isPro ? '/Blyp-Pro-Icon.svg' : '/Blyp-Normal-Icon.svg'}
          alt="Blyp"
          className="app-nav__logo-img"
        />
      </div>

      {/* Links */}
      <ul className="app-nav__list">
        {NAV_ITEMS.map(({ to, icon: Icon, label, pro }) => {
          const locked = pro && !isPro;
          return (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `app-nav__link ${isActive ? 'app-nav__link--active' : ''} ${locked ? 'app-nav__link--locked' : ''}`
                }
                aria-disabled={locked}
                onClick={locked ? (e) => e.preventDefault() : onClose}
              >
                <Icon size={20} strokeWidth={1.5} className="app-nav__icon" />
                <span className="app-nav__label">{label}</span>
                {locked && <Lock size={12} className="app-nav__lock" />}
              </NavLink>
            </li>
          );
        })}
      </ul>

    </nav>
  );

  return navContent;
}
