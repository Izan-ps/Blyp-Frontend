import { useState, useId } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getPasswordStrength, STRENGTH_COLOR } from '../utils/passwordStrength';
import './auth.css';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate  = useNavigate();
  const { t } = useTranslation();

  const [nombre,         setNombre]         = useState('');
  const [email,          setEmail]          = useState('');
  const [emailRepeat,    setEmailRepeat]    = useState('');
  const [password,       setPassword]       = useState('');
  const [passwordRepeat, setPasswordRepeat] = useState('');
  const [showPwd,        setShowPwd]        = useState(false);
  const [showPwdRepeat,  setShowPwdRepeat]  = useState(false);
  const [legal,          setLegal]          = useState(false);
  const [errors,         setErrors]         = useState({});
  const [loading,        setLoading]        = useState(false);
  const checkboxId = useId();

  const pwdStrength = getPasswordStrength(password);

  function clearError(field) {
    setErrors(v => ({ ...v, [field]: undefined }));
  }

  function validate() {
    const errs = {};

    if (!nombre.trim())
      errs.nombre = t('register.err_username_required');

    if (!email.trim())
      errs.email = t('register.err_email_required');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      errs.email = t('register.err_email_invalid');

    if (!emailRepeat.trim())
      errs.emailRepeat = t('register.err_emailRepeat_required');
    else if (email !== emailRepeat)
      errs.emailRepeat = t('register.err_emailRepeat_mismatch');

    // La contraseña debe alcanzar nivel 4 (todos los requisitos cumplidos).
    // getPasswordStrength devuelve 0–4 según cuántos criterios se cumplen.
    if (getPasswordStrength(password) < 4)
      errs.password = t('register.err_password_strength');

    if (!passwordRepeat)
      errs.passwordRepeat = t('register.err_passwordRepeat_required');
    else if (password !== passwordRepeat)
      errs.passwordRepeat = t('register.err_passwordRepeat_mismatch');

    if (!legal)
      errs.legal = t('register.err_legal_required');

    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      await register(nombre.trim(), email, password);
      // El backend crea el usuario no verificado y envía el código por email.
      // No se guarda sesión aquí; el usuario debe verificar el email primero.
      navigate(`/verify-email?email=${encodeURIComponent(email)}`, { replace: true });
    } catch (err) {
      setErrors({ general: err.message });
      setLoading(false);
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
          <h1 className="auth-heading__title">{t('register.title')}</h1>
          <p className="auth-heading__sub">{t('register.sub')}</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>

          <div className="auth-field">
            <label className="auth-label" htmlFor="reg-nombre">
              {t('register.username')}
            </label>
            <input
              id="reg-nombre"
              type="text"
              className={`auth-input${errors.nombre ? ' auth-input--error' : ''}`}
              placeholder={t('register.usernamePlaceholder')}
              autoComplete="username"
              maxLength={50}
              value={nombre}
              onChange={e => { setNombre(e.target.value); clearError('nombre'); }}
            />
            {errors.nombre && <span className="auth-error">{errors.nombre}</span>}
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="reg-email">
              {t('register.email')}
            </label>
            <input
              id="reg-email"
              type="email"
              className={`auth-input${errors.email ? ' auth-input--error' : ''}`}
              placeholder={t('register.emailPlaceholder')}
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={e => { setEmail(e.target.value); clearError('email'); }}
            />
            {errors.email && <span className="auth-error">{errors.email}</span>}
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="reg-email-repeat">
              {t('register.emailRepeat')}
            </label>
            <input
              id="reg-email-repeat"
              type="email"
              className={`auth-input${errors.emailRepeat ? ' auth-input--error' : ''}`}
              placeholder={t('register.emailPlaceholder')}
              autoComplete="email"
              maxLength={254}
              value={emailRepeat}
              onChange={e => { setEmailRepeat(e.target.value); clearError('emailRepeat'); }}
            />
            {errors.emailRepeat && <span className="auth-error">{errors.emailRepeat}</span>}
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="reg-password">
              {t('register.password')}
            </label>
            <div className="auth-pwd-wrap">
              <input
                id="reg-password"
                type={showPwd ? 'text' : 'password'}
                className={`auth-input${errors.password ? ' auth-input--error' : ''}`}
                placeholder={t('register.passwordPlaceholder')}
                autoComplete="new-password"
                maxLength={128}
                value={password}
                onChange={e => { setPassword(e.target.value); clearError('password'); }}
              />
              <button type="button" className="auth-eye" onClick={() => setShowPwd(v => !v)} aria-label={showPwd ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
                {showPwd ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
              </button>
            </div>
            {password && (
              <>
                <div className="auth-strength">
                  <div className="auth-strength__bars">
                    {[1, 2, 3, 4].map(n => (
                      <div
                        key={n}
                        className={`auth-strength__bar${pwdStrength >= n ? ' auth-strength__bar--on' : ''}`}
                        style={pwdStrength >= n ? { backgroundColor: STRENGTH_COLOR[pwdStrength] } : {}}
                      />
                    ))}
                  </div>
                </div>
                <ul className="auth-reqs">
                  <li className={password.length >= 8  ? 'auth-req--ok' : ''}>
                    <CheckCircle2 size={12} strokeWidth={2} />{t('register.pwd_req_length')}
                  </li>
                  <li className={/[A-Z]/.test(password) ? 'auth-req--ok' : ''}>
                    <CheckCircle2 size={12} strokeWidth={2} />{t('register.pwd_req_upper')}
                  </li>
                  <li className={/[0-9]/.test(password) ? 'auth-req--ok' : ''}>
                    <CheckCircle2 size={12} strokeWidth={2} />{t('register.pwd_req_number')}
                  </li>
                  <li className={/[^A-Za-z0-9]/.test(password) ? 'auth-req--ok' : ''}>
                    <CheckCircle2 size={12} strokeWidth={2} />{t('register.pwd_req_symbol')}
                  </li>
                </ul>
              </>
            )}
            {errors.password && <span className="auth-error">{errors.password}</span>}
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="reg-password-repeat">
              {t('register.passwordRepeat')}
            </label>
            <div className="auth-pwd-wrap">
              <input
                id="reg-password-repeat"
                type={showPwdRepeat ? 'text' : 'password'}
                className={`auth-input${errors.passwordRepeat ? ' auth-input--error' : ''}`}
                placeholder={t('register.passwordRepeatPlaceholder')}
                autoComplete="new-password"
                maxLength={128}
                value={passwordRepeat}
                onChange={e => { setPasswordRepeat(e.target.value); clearError('passwordRepeat'); }}
              />
              <button type="button" className="auth-eye" onClick={() => setShowPwdRepeat(v => !v)} aria-label={showPwdRepeat ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
                {showPwdRepeat ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
              </button>
            </div>
            {errors.passwordRepeat && <span className="auth-error">{errors.passwordRepeat}</span>}
          </div>

          <div className={`auth-checkbox${errors.legal ? ' auth-checkbox--error' : ''}`}>
            <input
              id={checkboxId}
              type="checkbox"
              className="auth-checkbox__input"
              checked={legal}
              onChange={e => { setLegal(e.target.checked); clearError('legal'); }}
            />
            <label htmlFor={checkboxId} className="auth-checkbox__label">
              {t('register.legal_before')}<Link to="/privacy" target="_blank" rel="noopener noreferrer">{t('register.legal_privacy')}</Link>{t('register.legal_middle')}<Link to="/terms" target="_blank" rel="noopener noreferrer">{t('register.legal_terms')}</Link>{t('register.legal_after')}
            </label>
          </div>
          {errors.legal && <span className="auth-error">{errors.legal}</span>}

          {errors.general && (
            <p className="auth-error" role="alert">{errors.general}</p>
          )}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? 'Creando cuenta…' : t('register.submit')}
          </button>

        </form>

        <p className="auth-switch">
          {t('register.hasAccount')}{' '}
          <Link to="/login">{t('register.loginLink')}</Link>
        </p>

      </div>
    </div>
  );
}
