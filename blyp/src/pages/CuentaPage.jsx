import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  UserCircle, Home, Refrigerator, ClipboardList,
  Wallet, ChefHat, Lock, Menu, X,
  ShieldCheck, ShieldOff, KeyRound, LogOut, Trash2,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AppNav from '../components/AppNav';
import Footer from '../components/Footer';
import './CuentaPage.css';

const MOBILE_NAV = [
  { to: '/dashboard', icon: Home,          label: 'Inicio'             },
  { to: '/nevera',    icon: Refrigerator,  label: 'Nevera'             },
  { to: '/listas',    icon: ClipboardList, label: 'Listas'             },
  { to: '/gastos',    icon: Wallet,        label: 'Gastos',  pro: true },
  { to: '/recetas',   icon: ChefHat,       label: 'Recetas', pro: true },
  { to: '/cuenta',    icon: UserCircle,    label: 'Cuenta'             },
];

// ── Mock — sustituir por datos reales del servidor ────────────────────────────
// TODO: obtener joinDate y has2FA de /api/cuenta/perfil
const MOCK_JOIN_DATE = '2025-11-15';
const MOCK_HAS_2FA   = false;
// ─────────────────────────────────────────────────────────────────────────────

function formatJoinDate(dateStr) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('es-ES', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
}

export default function CuentaPage() {
  const { user, logout } = useAuth();
  const isPro   = user?.isPro ?? false;
  const nombre  = user?.name  ?? 'Usuario';

  const navigate = useNavigate();
  const [navOpen, setNavOpen] = useState(false);
  const [has2FA,  setHas2FA]  = useState(MOCK_HAS_2FA);
  const [confirmDelete, setConfirmDelete] = useState(false);

  function handleToggle2FA() {
    // TODO: POST /api/cuenta/2fa/toggle
    setHas2FA(v => !v);
  }

  function handleCambiarPassword() {
    // TODO: navegar a /cuenta/cambiar-password o abrir modal
    console.log('Cambiar contraseña');
  }

  function handleLogout() {
    logout();
    navigate('/', { replace: true });
  }

  function handleDeleteAccount() {
    // TODO: DELETE /api/cuenta
    console.log('Borrar cuenta');
    setConfirmDelete(false);
  }

  return (
    <div className="cuenta">

      {/* ── Header mobile ── */}
      <div className={`cuenta__mobile-header${navOpen ? ' cuenta__mobile-header--nav-open' : ''}`}>
        <Link to="/dashboard" className="cuenta__mobile-logo-link">
          <img
            src={isPro ? '/Blyp-Pro-Icon.svg' : '/Blyp-Normal-Icon.svg'}
            alt="Blyp"
            className="cuenta__mobile-logo"
          />
        </Link>

        <span className="cuenta__mobile-title">Mi Cuenta</span>

        <nav className={`cuenta__mobile-nav ${navOpen ? 'cuenta__mobile-nav--open' : ''}`}>
          {MOBILE_NAV.map(({ to, icon: Icon, label, pro }) => {
            const locked = pro && !isPro;
            return (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `mobile-nav__link ${isActive ? 'mobile-nav__link--active' : ''} ${locked ? 'mobile-nav__link--locked' : ''}`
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
          className="cuenta__mobile-hamburger"
          onClick={() => setNavOpen(v => !v)}
          aria-label={navOpen ? 'Cerrar navegación' : 'Abrir navegación'}
        >
          {navOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
        </button>
      </div>

      {/* ── Cuerpo ── */}
      <div className="cuenta__body">
        <AppNav isOpen={navOpen} onClose={() => setNavOpen(false)} />

        <div className="cuenta__content">

          {/* ── Header desktop ── */}
          <header className="cuenta__header">
            <div className="cuenta__header-title">
              <UserCircle size={28} strokeWidth={1.5} className="cuenta__header-icon" />
              <h1>Mi Cuenta</h1>
            </div>
          </header>

          <div className="cuenta__scroll">
            <div className="cuenta__inner">

              {/* ── Perfil ── */}
              <section className="cuenta__profile">
                <div className="cuenta__avatar">
                  <span className="cuenta__avatar-initial">{nombre.charAt(0).toUpperCase()}</span>
                </div>
                <div className="cuenta__profile-info">
                  <div className="cuenta__profile-name-row">
                    <h2 className="cuenta__profile-name">{nombre}</h2>
                    <span className={`cuenta__badge${isPro ? ' cuenta__badge--pro' : ''}`}>
                      {isPro ? 'Pro' : 'Normal'}
                    </span>
                  </div>
                  <p className="cuenta__join-date">
                    Se ha unido el {formatJoinDate(MOCK_JOIN_DATE)}
                  </p>
                </div>
              </section>

              {/* ── Opciones ── */}
              <section className="cuenta__options">

                {/* Verificación en 2 pasos */}
                <div className="cuenta__option-row">
                  <div className="cuenta__option-left">
                    <div className="cuenta__option-icon-wrap cuenta__option-icon-wrap--shield">
                      {has2FA
                        ? <ShieldCheck size={20} strokeWidth={1.5} />
                        : <ShieldOff   size={20} strokeWidth={1.5} />}
                    </div>
                    <div className="cuenta__option-text">
                      <span className="cuenta__option-label">Verificación en 2 pasos</span>
                      <span className="cuenta__option-desc">
                        {has2FA ? 'Activada — tu cuenta está protegida' : 'Añade una capa extra de seguridad'}
                      </span>
                    </div>
                  </div>
                  <button
                    className={`cuenta__option-btn${has2FA ? ' cuenta__option-btn--danger-outline' : ''}`}
                    onClick={handleToggle2FA}
                  >
                    {has2FA ? 'Desactivar' : 'Activar'}
                  </button>
                </div>

                <div className="cuenta__divider" />

                {/* Cambiar contraseña */}
                <button className="cuenta__option-row cuenta__option-row--btn" onClick={handleCambiarPassword}>
                  <div className="cuenta__option-left">
                    <div className="cuenta__option-icon-wrap">
                      <KeyRound size={20} strokeWidth={1.5} />
                    </div>
                    <div className="cuenta__option-text">
                      <span className="cuenta__option-label">Cambiar contraseña</span>
                      <span className="cuenta__option-desc">Actualiza tu contraseña de acceso</span>
                    </div>
                  </div>
                  <ChevronRight size={18} strokeWidth={1.5} className="cuenta__option-chevron" />
                </button>

                <div className="cuenta__divider" />

                {/* Cerrar sesión */}
                <button className="cuenta__option-row cuenta__option-row--btn" onClick={handleLogout}>
                  <div className="cuenta__option-left">
                    <div className="cuenta__option-icon-wrap">
                      <LogOut size={20} strokeWidth={1.5} />
                    </div>
                    <div className="cuenta__option-text">
                      <span className="cuenta__option-label">Cerrar sesión</span>
                      <span className="cuenta__option-desc">Salir de tu cuenta en este dispositivo</span>
                    </div>
                  </div>
                  <ChevronRight size={18} strokeWidth={1.5} className="cuenta__option-chevron" />
                </button>

                <div className="cuenta__divider" />

                {/* Borrar cuenta */}
                {confirmDelete ? (
                  <div className="cuenta__option-row cuenta__delete-confirm">
                    <div className="cuenta__option-left">
                      <div className="cuenta__option-icon-wrap cuenta__option-icon-wrap--danger">
                        <Trash2 size={20} strokeWidth={1.5} />
                      </div>
                      <div className="cuenta__option-text">
                        <span className="cuenta__option-label cuenta__option-label--danger">¿Seguro que quieres borrar tu cuenta?</span>
                        <span className="cuenta__option-desc">Esta acción es permanente e irreversible</span>
                      </div>
                    </div>
                    <div className="cuenta__delete-actions">
                      <button className="cuenta__option-btn cuenta__option-btn--ghost" onClick={() => setConfirmDelete(false)}>
                        Cancelar
                      </button>
                      <button className="cuenta__option-btn cuenta__option-btn--danger" onClick={handleDeleteAccount}>
                        Borrar
                      </button>
                    </div>
                  </div>
                ) : (
                  <button className="cuenta__option-row cuenta__option-row--btn" onClick={() => setConfirmDelete(true)}>
                    <div className="cuenta__option-left">
                      <div className="cuenta__option-icon-wrap cuenta__option-icon-wrap--danger">
                        <Trash2 size={20} strokeWidth={1.5} />
                      </div>
                      <div className="cuenta__option-text">
                        <span className="cuenta__option-label cuenta__option-label--danger">Borrar cuenta</span>
                        <span className="cuenta__option-desc">Esta acción es permanente e irreversible</span>
                      </div>
                    </div>
                    <ChevronRight size={18} strokeWidth={1.5} className="cuenta__option-chevron" />
                  </button>
                )}

              </section>

            </div>
            <Footer />
          </div>

        </div>
      </div>
    </div>
  );
}
