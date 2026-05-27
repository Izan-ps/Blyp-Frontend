import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './auth.css';

// Bloqueo por intentos fallidos: tras MAX_ATTEMPTS errores consecutivos el formulario
// se deshabilita durante LOCKOUT_MS milisegundos y muestra una cuenta atrás.
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS   = 30_000;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const { t } = useTranslation();

  const [email,       setEmail]       = useState('');
  const [password,    setPassword]    = useState('');
  const [showPwd,     setShowPwd]     = useState(false);
  const [errors,      setErrors]      = useState({});
  const [attempts,    setAttempts]    = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [countdown,   setCountdown]   = useState(0);

  const isLocked = lockedUntil > Date.now();

  // Actualiza el contador de segundos restantes mientras el formulario está bloqueado.
  useEffect(() => {
    if (!lockedUntil) return;
    const id = setInterval(() => {
      const remaining = Math.ceil((lockedUntil - Date.now()) / 1000);
      if (remaining <= 0) { setLockedUntil(0); setAttempts(0); setCountdown(0); }
      else setCountdown(remaining);
    }, 500);
    return () => clearInterval(id);
  }, [lockedUntil]);

  // Incrementa el contador de fallos y activa el bloqueo al llegar al límite.
  function recordFailure() {
    const next = attempts + 1;
    if (next >= MAX_ATTEMPTS) {
      setLockedUntil(Date.now() + LOCKOUT_MS);
      setCountdown(LOCKOUT_MS / 1000);
      setAttempts(0);
    } else {
      setAttempts(next);
    }
  }

  function validate() {
    const errs = {};
    if (!email.trim())
      errs.email = t('login.err_email_required');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      errs.email = t('login.err_email_invalid');
    if (!password)
      errs.password = t('login.err_password_required');
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (isLocked) return;
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    try {
      const result = await login(email, password);
      setAttempts(0);
      // Si el usuario tiene 2FA activo el backend no devuelve token todavía.
      // Se pasa el email por URL para que Verify2FAPage pueda completar el login.
      if (result.pendiente2fa) {
        navigate(`/verify-2fa?email=${encodeURIComponent(result.email)}`, { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      recordFailure();
      setErrors({ general: err.message });
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-brand">
          <img src="/Blyp-Normal-Icon.svg" alt="Blyp" className="auth-brand__logo" />
          <span className="auth-brand__name">Blyp</span>
        </div>

        <div className="auth-heading">
          <h1 className="auth-heading__title">{t('login.title')}</h1>
          <p className="auth-heading__sub">{t('login.sub')}</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>

          <div className="auth-field">
            <label className="auth-label" htmlFor="login-email">
              {t('login.email')}
            </label>
            <input
              id="login-email"
              type="email"
              className={`auth-input${errors.email ? ' auth-input--error' : ''}`}
              placeholder={t('login.emailPlaceholder')}
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={e => { setEmail(e.target.value); setErrors(v => ({ ...v, email: undefined })); }}
            />
            {errors.email && <span className="auth-error">{errors.email}</span>}
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="login-password">
              {t('login.password')}
            </label>
            <div className="auth-pwd-wrap">
              <input
                id="login-password"
                type={showPwd ? 'text' : 'password'}
                className={`auth-input${errors.password ? ' auth-input--error' : ''}`}
                placeholder={t('login.passwordPlaceholder')}
                autoComplete="current-password"
                maxLength={128}
                value={password}
                onChange={e => { setPassword(e.target.value); setErrors(v => ({ ...v, password: undefined })); }}
              />
              <button type="button" className="auth-eye" onClick={() => setShowPwd(v => !v)} aria-label={showPwd ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
                {showPwd ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
              </button>
            </div>
            {errors.password && <span className="auth-error">{errors.password}</span>}
          </div>

          {errors.general && !isLocked && (
            <p className="auth-error" role="alert">{errors.general}</p>
          )}

          {isLocked && (
            <p className="auth-error" role="alert">
              Demasiados intentos fallidos. Espera {countdown}s.
            </p>
          )}

          <button type="submit" className="auth-submit" disabled={isLocked}>
            {t('login.submit')}
          </button>

        </form>

        <p className="auth-switch">
          {t('login.noAccount')}{' '}
          <Link to="/register">{t('login.registerLink')}</Link>
        </p>

      </div>
    </div>
  );
}
