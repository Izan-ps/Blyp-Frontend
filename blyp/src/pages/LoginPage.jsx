import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import './auth.css';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const { t } = useTranslation();

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [errors,   setErrors]   = useState({});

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

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    // TODO: POST /api/auth/login
    login({ name: 'Usuario', isPro: false });
    navigate('/dashboard', { replace: true });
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
              value={email}
              onChange={e => { setEmail(e.target.value); setErrors(v => ({ ...v, email: undefined })); }}
            />
            {errors.email && <span className="auth-error">{errors.email}</span>}
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="login-password">
              {t('login.password')}
            </label>
            <input
              id="login-password"
              type="password"
              className={`auth-input${errors.password ? ' auth-input--error' : ''}`}
              placeholder={t('login.passwordPlaceholder')}
              autoComplete="current-password"
              value={password}
              onChange={e => { setPassword(e.target.value); setErrors(v => ({ ...v, password: undefined })); }}
            />
            {errors.password && <span className="auth-error">{errors.password}</span>}
          </div>

          <button type="submit" className="auth-submit">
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
