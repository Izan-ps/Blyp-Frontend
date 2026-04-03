import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserCircle,
  ShieldCheck, ShieldOff, KeyRound, LogOut, Trash2,
  ChevronRight, Sun, Moon, Palette,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import AppNav from '../components/AppNav';
import MobilePageHeader from '../components/MobilePageHeader';
import Footer from '../components/Footer';
import './CuentaPage.css';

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
  const { theme, toggle: toggleTheme, colorblind, toggleColorblind } = useTheme();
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
    navigate('/cuenta/cambiar-password');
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
      <MobilePageHeader title="Mi Cuenta" navOpen={navOpen} setNavOpen={setNavOpen} />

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

              {/* ── Apariencia ── */}
              <section>
                <h3 className="cuenta__section-title">Apariencia</h3>
                <div className="cuenta__options">
                <div className="cuenta__appearance">
                  <div className="cuenta__option-row">
                    <div className="cuenta__option-left">
                      <div className="cuenta__option-icon-wrap">
                        {theme === 'dark' ? <Sun size={20} strokeWidth={1.5} /> : <Moon size={20} strokeWidth={1.5} />}
                      </div>
                      <div className="cuenta__option-text">
                        <span className="cuenta__option-label">Modo oscuro</span>
                        <span className="cuenta__option-desc">
                          {theme === 'dark' ? 'Activado' : 'Desactivado'}
                        </span>
                      </div>
                    </div>
                    <button
                      className={`cuenta__option-btn${theme === 'dark' ? ' cuenta__option-btn--danger-outline' : ''}`}
                      onClick={toggleTheme}
                    >
                      {theme === 'dark' ? 'Desactivar' : 'Activar'}
                    </button>
                  </div>

                  <div className="cuenta__divider cuenta__divider--appearance" />

                  <div className="cuenta__option-row">
                    <div className="cuenta__option-left">
                      <div className="cuenta__option-icon-wrap">
                        <Palette size={20} strokeWidth={1.5} />
                      </div>
                      <div className="cuenta__option-text">
                        <span className="cuenta__option-label">Modo daltónico</span>
                        <span className="cuenta__option-desc">
                          {colorblind ? 'Activado — paleta azul/ámbar' : 'Desactivado'}
                        </span>
                      </div>
                    </div>
                    <button
                      className={`cuenta__option-btn${colorblind ? ' cuenta__option-btn--danger-outline' : ''}`}
                      onClick={toggleColorblind}
                    >
                      {colorblind ? 'Desactivar' : 'Activar'}
                    </button>
                  </div>
                </div>
                </div>
              </section>

              {/* ── Seguridad ── */}
              <section>
                <h3 className="cuenta__section-title">Seguridad</h3>
                <div className="cuenta__options">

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

                </div>
              </section>

            </div>
            <Footer />
          </div>

        </div>
      </div>
    </div>
  );
}
