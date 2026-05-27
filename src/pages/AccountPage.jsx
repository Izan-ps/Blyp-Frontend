import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  UserCircle,
  ShieldCheck, ShieldOff, KeyRound, LogOut, Trash2,
  ChevronRight, Sun, Moon, Palette, Sparkles, XCircle, Send,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import AppNav from '../components/AppNav';
import MobilePageHeader from '../components/MobilePageHeader';
import Footer from '../components/Footer';
import './AccountPage.css';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

function formatJoinDate(dateStr) {
  const datePart = String(dateStr).split('T')[0];
  return new Date(datePart + 'T00:00:00').toLocaleDateString('es-ES', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
}

export default function AccountPage() {
  const { user, token, logout, refreshUser } = useAuth();
  const { theme, toggle: toggleTheme, colorblind, toggleColorblind } = useTheme();
  const isPro   = user?.isPro ?? false;
  const nombre  = user?.name  ?? 'Usuario';

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Stripe redirige a /account?upgrade=success tras completar el pago desde UpgradePage.
  const upgradeSuccess = searchParams.get('upgrade') === 'success';

  const [navOpen,    setNavOpen]    = useState(false);
  const [joinDate,   setJoinDate]   = useState(null);
  const [has2fa,     setHas2fa]     = useState(false);
  const [toggle2faLoading, setToggle2faLoading] = useState(false);
  const [confirmDelete,      setConfirmDelete]      = useState(false);
  const [confirmCancelPro,   setConfirmCancelPro]   = useState(false);
  const [cancelProLoading,   setCancelProLoading]   = useState(false);
  const [tgVinculado,        setTgVinculado]        = useState(false);
  const [tgLoading,          setTgLoading]          = useState(false);

  useEffect(() => {
    fetch(`${API}/api/cuenta/perfil`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(d => { setJoinDate(d.joinDate ?? null); setHas2fa(d.has2fa ?? false); })
      .catch(() => {});
  }, [token]);

  useEffect(() => {
    if (!isPro) return;
    fetch(`${API}/api/telegram/estado`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(d => setTgVinculado(d.vinculado ?? false))
      .catch(() => {});
  }, [token, isPro]);

  // Flujo de vinculación de Telegram:
  // 1. El backend genera un código de un solo uso de 6 caracteres (válido 15 min).
  // 2. Se abre t.me/BlypAppBot?start=<código> en nueva pestaña.
  // 3. El usuario manda el comando /start al bot; el bot valida el código y vincula la cuenta.
  // 4. Se asume éxito tras 3s (no hay callback del bot al frontend en este flujo).
  async function handleVincularTelegram() {
    setTgLoading(true);
    try {
      const res  = await fetch(`${API}/api/telegram/vincular`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        const bot = import.meta.env.VITE_TELEGRAM_BOT ?? 'BlypAppBot';
        window.open(`https://t.me/${bot}?start=${data.codigo}`, '_blank');
        setTimeout(() => setTgVinculado(true), 3000);
      }
    } finally {
      setTgLoading(false);
    }
  }

  async function handleDesvincularTelegram() {
    setTgLoading(true);
    try {
      await fetch(`${API}/api/telegram/vincular`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setTgVinculado(false);
    } finally {
      setTgLoading(false);
    }
  }

  // Cancela la suscripción en Stripe y actualiza el rol en sesión via refreshUser.
  async function handleCancelarPro() {
    setCancelProLoading(true);
    try {
      const res = await fetch(`${API}/api/pagos/cancelar`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      setConfirmCancelPro(false);
      await refreshUser();
    } catch {
      // silently close — the user can retry
    } finally {
      setCancelProLoading(false);
    }
  }

  async function handleToggle2FA() {
    setToggle2faLoading(true);
    try {
      const res = await fetch(`${API}/api/cuenta/toggle-2fa`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setHas2fa(data.has2fa);
    } finally {
      setToggle2faLoading(false);
    }
  }

  function handleCambiarPassword() {
    navigate('/account/change-password');
  }

  function handleLogout() {
    logout();
    navigate('/', { replace: true });
  }

  async function handleDeleteAccount() {
    await fetch(`${API}/api/cuenta`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {});
    setConfirmDelete(false);
    logout();
    navigate('/', { replace: true });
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
                    {joinDate ? `Se ha unido el ${formatJoinDate(joinDate)}` : 'Cargando…'}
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

              {/* ── Integraciones (solo Pro) ── */}
              {isPro && (
                <section>
                  <h3 className="account__section-title">Integraciones</h3>
                  <div className="account__options">
                    <div className="account__option-row">
                      <div className="account__option-left">
                        <div className="account__option-icon-wrap account__option-icon-wrap--shield">
                          <Send size={20} strokeWidth={1.5} />
                        </div>
                        <div className="account__option-text">
                          <span className="account__option-label">Bot de Telegram</span>
                          <span className="account__option-desc">
                            {tgVinculado
                              ? 'Cuenta vinculada — gestiona tu nevera por voz'
                              : 'Gestiona tu nevera por mensajes de voz'}
                          </span>
                        </div>
                      </div>
                      {tgVinculado ? (
                        <button
                          className="account__option-btn account__option-btn--danger-outline"
                          onClick={handleDesvincularTelegram}
                          disabled={tgLoading}
                        >
                          {tgLoading ? 'Desvinculando…' : 'Desvincular'}
                        </button>
                      ) : (
                        <button
                          className="account__option-btn"
                          onClick={handleVincularTelegram}
                          disabled={tgLoading}
                        >
                          {tgLoading ? 'Abriendo…' : 'Vincular'}
                        </button>
                      )}
                    </div>
                  </div>
                </section>
              )}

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
                      {has2fa
                        ? <ShieldCheck size={20} strokeWidth={1.5} />
                        : <ShieldOff   size={20} strokeWidth={1.5} />}
                    </div>
                    <div className="account__option-text">
                      <span className="account__option-label">Verificación en 2 pasos</span>
                      <span className="account__option-desc">
                        {has2fa ? 'Activada — tu cuenta está protegida' : 'Añade una capa extra de seguridad'}
                      </span>
                    </div>
                  </div>
                  <button
                    className={`account__option-btn${has2fa ? ' account__option-btn--danger-outline' : ''}`}
                    onClick={handleToggle2FA}
                    disabled={toggle2faLoading}
                  >
                    {has2fa ? 'Desactivar' : 'Activar'}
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
