import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  UserCircle,
  ShieldCheck, ShieldOff, KeyRound, LogOut, Trash2,
  ChevronRight, Sun, Moon, Palette, Sparkles, XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import AppNav from '../components/AppNav';
import MobilePageHeader from '../components/MobilePageHeader';
import Footer from '../components/Footer';
import './AccountPage.css';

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

export default function AccountPage() {
  const { user, logout } = useAuth();
  const { theme, toggle: toggleTheme, colorblind, toggleColorblind } = useTheme();
  const isPro   = user?.isPro ?? false;
  const nombre  = user?.name  ?? 'Usuario';

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const upgradeSuccess = searchParams.get('upgrade') === 'success';

  const [navOpen, setNavOpen] = useState(false);
  const [has2FA,  setHas2FA]  = useState(MOCK_HAS_2FA);
  const [confirmDelete,      setConfirmDelete]      = useState(false);
  const [confirmCancelPro,   setConfirmCancelPro]   = useState(false);
  const [cancelProLoading,   setCancelProLoading]   = useState(false);

  function handleCancelarPro() {
    // TODO: POST /api/pagos/cancelar
    // Stripe cancela al final del periodo pagado, el webhook actualiza is_pro en BD
    setCancelProLoading(true);
    setTimeout(() => {
      setCancelProLoading(false);
      setConfirmCancelPro(false);
    }, 1000);
  }

  function handleToggle2FA() {
    // TODO: POST /api/cuenta/2fa/toggle
    setHas2FA(v => !v);
  }

  function handleCambiarPassword() {
    navigate('/account/change-password');
  }

  function handleLogout() {
    logout();
    navigate('/', { replace: true });
  }

  function handleDeleteAccount() {
    // TODO: DELETE /api/cuenta
    setConfirmDelete(false);
  }

  return (
    <div className="account">

      {/* ── Header mobile ── */}
      <MobilePageHeader title="Mi Cuenta" navOpen={navOpen} setNavOpen={setNavOpen} />

      {/* ── Cuerpo ── */}
      <div className="account__body">
        <AppNav isOpen={navOpen} onClose={() => setNavOpen(false)} />

        <div className="account__content">

          {/* ── Header desktop ── */}
          <header className="account__header">
            <div className="account__header-title">
              <UserCircle size={28} strokeWidth={1.5} className="account__header-icon" />
              <h1>Mi Cuenta</h1>
            </div>
          </header>

          <div className="account__scroll">
            <div className="account__inner">

              {/* ── Perfil ── */}
              <section className="account__profile">
                <div className="account__avatar">
                  <span className="account__avatar-initial">{nombre.charAt(0).toUpperCase()}</span>
                </div>
                <div className="account__profile-info">
                  <div className="account__profile-name-row">
                    <h2 className="account__profile-name">{nombre}</h2>
                    <span className={`account__badge${isPro ? ' account__badge--pro' : ''}`}>
                      {isPro ? 'Pro' : 'Normal'}
                    </span>
                  </div>
                  <p className="account__join-date">
                    Se ha unido el {formatJoinDate(MOCK_JOIN_DATE)}
                  </p>
                </div>
              </section>

              {/* ── Banner éxito upgrade ── */}
              {upgradeSuccess && (
                <div className="account__upgrade-success">
                  <Sparkles size={18} strokeWidth={1.5} />
                  <span>¡Ya eres Pro! Disfruta de todas las funcionalidades.</span>
                </div>
              )}

              {/* ── Plan (usuarios normales: upgrade / usuarios Pro: cancelar) ── */}
              <section>
                <h3 className="account__section-title">Plan</h3>
                <div className="account__options">
                  {!isPro ? (
                    <button
                      className="account__option-row account__option-row--btn"
                      onClick={() => navigate('/upgrade')}
                    >
                      <div className="account__option-left">
                        <div className="account__option-icon-wrap account__option-icon-wrap--pro">
                          <Sparkles size={20} strokeWidth={1.5} />
                        </div>
                        <div className="account__option-text">
                          <span className="account__option-label">Hazte Pro</span>
                          <span className="account__option-desc">Desbloquea gastos, recetas con IA y más por 2,99 €/mes</span>
                        </div>
                      </div>
                      <ChevronRight size={18} strokeWidth={1.5} className="account__option-chevron" />
                    </button>
                  ) : confirmCancelPro ? (
                    <div className="account__option-row account__delete-confirm">
                      <div className="account__option-left">
                        <div className="account__option-icon-wrap account__option-icon-wrap--danger">
                          <XCircle size={20} strokeWidth={1.5} />
                        </div>
                        <div className="account__option-text">
                          <span className="account__option-label account__option-label--danger">¿Cancelar suscripción Pro?</span>
                          <span className="account__option-desc">Seguirás siendo Pro hasta el final del periodo pagado</span>
                        </div>
                      </div>
                      <div className="account__delete-actions">
                        <button
                          className="account__option-btn account__option-btn--ghost"
                          onClick={() => setConfirmCancelPro(false)}
                          disabled={cancelProLoading}
                        >
                          Mantener
                        </button>
                        <button
                          className="account__option-btn account__option-btn--danger"
                          onClick={handleCancelarPro}
                          disabled={cancelProLoading}
                        >
                          {cancelProLoading ? 'Cancelando…' : 'Cancelar'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      className="account__option-row account__option-row--btn"
                      onClick={() => setConfirmCancelPro(true)}
                    >
                      <div className="account__option-left">
                        <div className="account__option-icon-wrap account__option-icon-wrap--pro">
                          <Sparkles size={20} strokeWidth={1.5} />
                        </div>
                        <div className="account__option-text">
                          <span className="account__option-label">Suscripción Pro activa</span>
                          <span className="account__option-desc">2,99 €/mes · Cancelar suscripción</span>
                        </div>
                      </div>
                      <ChevronRight size={18} strokeWidth={1.5} className="account__option-chevron" />
                    </button>
                  )}
                </div>
              </section>

              {/* ── Apariencia ── */}
              <section>
                <h3 className="account__section-title">Apariencia</h3>
                <div className="account__options">
                <div className="account__appearance">
                  <div className="account__option-row">
                    <div className="account__option-left">
                      <div className="account__option-icon-wrap">
                        {theme === 'dark' ? <Sun size={20} strokeWidth={1.5} /> : <Moon size={20} strokeWidth={1.5} />}
                      </div>
                      <div className="account__option-text">
                        <span className="account__option-label">Modo oscuro</span>
                        <span className="account__option-desc">
                          {theme === 'dark' ? 'Activado' : 'Desactivado'}
                        </span>
                      </div>
                    </div>
                    <button
                      className={`account__option-btn${theme === 'dark' ? ' account__option-btn--danger-outline' : ''}`}
                      onClick={toggleTheme}
                    >
                      {theme === 'dark' ? 'Desactivar' : 'Activar'}
                    </button>
                  </div>

                  <div className="account__divider account__divider--appearance" />

                  <div className="account__option-row">
                    <div className="account__option-left">
                      <div className="account__option-icon-wrap">
                        <Palette size={20} strokeWidth={1.5} />
                      </div>
                      <div className="account__option-text">
                        <span className="account__option-label">Modo daltónico</span>
                        <span className="account__option-desc">
                          {colorblind ? 'Activado — paleta azul/ámbar' : 'Desactivado'}
                        </span>
                      </div>
                    </div>
                    <button
                      className={`account__option-btn${colorblind ? ' account__option-btn--danger-outline' : ''}`}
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
                <h3 className="account__section-title">Seguridad</h3>
                <div className="account__options">

                {/* Verificación en 2 pasos */}
                <div className="account__option-row">
                  <div className="account__option-left">
                    <div className="account__option-icon-wrap account__option-icon-wrap--shield">
                      {has2FA
                        ? <ShieldCheck size={20} strokeWidth={1.5} />
                        : <ShieldOff   size={20} strokeWidth={1.5} />}
                    </div>
                    <div className="account__option-text">
                      <span className="account__option-label">Verificación en 2 pasos</span>
                      <span className="account__option-desc">
                        {has2FA ? 'Activada — tu cuenta está protegida' : 'Añade una capa extra de seguridad'}
                      </span>
                    </div>
                  </div>
                  <button
                    className={`account__option-btn${has2FA ? ' account__option-btn--danger-outline' : ''}`}
                    onClick={handleToggle2FA}
                  >
                    {has2FA ? 'Desactivar' : 'Activar'}
                  </button>
                </div>

                <div className="account__divider" />

                {/* Cambiar contraseña */}
                <button className="account__option-row account__option-row--btn" onClick={handleCambiarPassword}>
                  <div className="account__option-left">
                    <div className="account__option-icon-wrap">
                      <KeyRound size={20} strokeWidth={1.5} />
                    </div>
                    <div className="account__option-text">
                      <span className="account__option-label">Cambiar contraseña</span>
                      <span className="account__option-desc">Actualiza tu contraseña de acceso</span>
                    </div>
                  </div>
                  <ChevronRight size={18} strokeWidth={1.5} className="account__option-chevron" />
                </button>

                <div className="account__divider" />

                {/* Cerrar sesión */}
                <button className="account__option-row account__option-row--btn" onClick={handleLogout}>
                  <div className="account__option-left">
                    <div className="account__option-icon-wrap">
                      <LogOut size={20} strokeWidth={1.5} />
                    </div>
                    <div className="account__option-text">
                      <span className="account__option-label">Cerrar sesión</span>
                      <span className="account__option-desc">Salir de tu cuenta en este dispositivo</span>
                    </div>
                  </div>
                  <ChevronRight size={18} strokeWidth={1.5} className="account__option-chevron" />
                </button>

                <div className="account__divider" />

                {/* Borrar cuenta */}
                {confirmDelete ? (
                  <div className="account__option-row account__delete-confirm">
                    <div className="account__option-left">
                      <div className="account__option-icon-wrap account__option-icon-wrap--danger">
                        <Trash2 size={20} strokeWidth={1.5} />
                      </div>
                      <div className="account__option-text">
                        <span className="account__option-label account__option-label--danger">¿Seguro que quieres borrar tu cuenta?</span>
                        <span className="account__option-desc">Esta acción es permanente e irreversible</span>
                      </div>
                    </div>
                    <div className="account__delete-actions">
                      <button className="account__option-btn account__option-btn--ghost" onClick={() => setConfirmDelete(false)}>
                        Cancelar
                      </button>
                      <button className="account__option-btn account__option-btn--danger" onClick={handleDeleteAccount}>
                        Borrar
                      </button>
                    </div>
                  </div>
                ) : (
                  <button className="account__option-row account__option-row--btn" onClick={() => setConfirmDelete(true)}>
                    <div className="account__option-left">
                      <div className="account__option-icon-wrap account__option-icon-wrap--danger">
                        <Trash2 size={20} strokeWidth={1.5} />
                      </div>
                      <div className="account__option-text">
                        <span className="account__option-label account__option-label--danger">Borrar cuenta</span>
                        <span className="account__option-desc">Esta acción es permanente e irreversible</span>
                      </div>
                    </div>
                    <ChevronRight size={18} strokeWidth={1.5} className="account__option-chevron" />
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
