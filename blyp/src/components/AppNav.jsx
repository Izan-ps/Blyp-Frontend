import { NavLink } from 'react-router-dom';
import {
  Home, Refrigerator, ClipboardList,
  Wallet, ChefHat, UserCircle, Lock,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import './AppNav.css';

export default function AppNav({ isOpen = false, onClose = () => {} }) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const isPro = user?.isPro ?? false;

  const NAV_ITEMS = [
    { to: '/dashboard', icon: Home,          label: t('appnav.home')     },
    { to: '/nevera',    icon: Refrigerator,  label: t('appnav.fridge')   },
    { to: '/listas',    icon: ClipboardList, label: t('appnav.lists')    },
    { to: '/gastos',    icon: Wallet,        label: t('appnav.expenses'), pro: true },
    { to: '/recetas',   icon: ChefHat,       label: t('appnav.recipes'),  pro: true },
    { to: '/cuenta',    icon: UserCircle,    label: t('appnav.account')  },
  ];

  return (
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
}
