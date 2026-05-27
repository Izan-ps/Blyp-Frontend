import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, KeyRound, Mail, Eye, EyeOff,
  CheckCircle2, AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getPasswordStrength, STRENGTH_LABEL, STRENGTH_COLOR } from '../utils/passwordStrength';
import AppNav from '../components/AppNav';
import MobilePageHeader from '../components/MobilePageHeader';
import Footer from '../components/Footer';
import './ChangePasswordPage.css';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
const CODE_LENGTH = 6;

export default function ChangePasswordPage() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [navOpen,     setNavOpen]     = useState(false);
  const [digits,      setDigits]      = useState(Array(CODE_LENGTH).fill(''));
  const [newPwd,      setNewPwd]      = useState('');
  const [confirmPwd,  setConfirmPwd]  = useState('');
  const [showNew,     setShowNew]     = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors,      setErrors]      = useState({});
  const [loading,     setLoading]     = useState(false);
  const [step,        setStep]        = useState('form'); // 'form' | 'success'

  const digitRefs = useRef([]);

  // Al montar la página se solicita automáticamente el envío del código por email.
  // No hace falta que el usuario pulse ningún botón — el código llega al abrir la página.
  useEffect(() => {
    fetch(`${API}/api/cuenta/solicitar-cambio-password`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {});
  }, [token]);

  const strength    = getPasswordStrength(newPwd);
  const codeStr     = digits.join('');
  const codeComplete = digits.every(d => d !== '');
  const pwdMatch    = newPwd && confirmPwd && newPwd === confirmPwd;

  // Gestión del campo OTP de 6 dígitos:
  // - handleDigit: acepta un dígito y mueve el foco al siguiente campo automáticamente.
  // - handleDigitKey: Backspace borra y retrocede; flechas mueven el foco entre casillas.
  // - handlePaste: permite pegar el código completo de una vez.
  function handleDigit(i, raw) {
    const v = raw.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[i] = v;
    setDigits(next);
    setErrors(e => ({ ...e, code: '' }));
    if (v && i < CODE_LENGTH - 1) digitRefs.current[i + 1]?.focus();
  }

  function handleDigitKey(i, e) {
    if (e.key === 'Backspace') {
      if (digits[i]) {
        const next = [...digits]; next[i] = ''; setDigits(next);
      } else if (i > 0) {
        digitRefs.current[i - 1]?.focus();
      }
    }
    if (e.key === 'ArrowLeft'  && i > 0)             digitRefs.current[i - 1]?.focus();
    if (e.key === 'ArrowRight' && i < CODE_LENGTH - 1) digitRefs.current[i + 1]?.focus();
  }

  function handlePaste(e) {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, CODE_LENGTH);
    const next = Array(CODE_LENGTH).fill('');
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setDigits(next);
    const focus = Math.min(pasted.length, CODE_LENGTH - 1);
    digitRefs.current[focus]?.focus();
  }

  function validate() {
    const e = {};
    if (!codeComplete)              e.code       = 'Introduce el código de 6 dígitos';
    if (!newPwd)                    e.newPwd     = 'Introduce tu nueva contraseña';
    else if (strength < 4)          e.newPwd     = 'La contraseña no cumple todos los requisitos';
    if (!confirmPwd)                e.confirmPwd = 'Confirma tu nueva contraseña';
    else if (newPwd !== confirmPwd) e.confirmPwd = 'Las contraseñas no coinciden';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/cuenta/cambiar-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ codigo: codeStr, nuevaPassword: newPwd }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setErrors({ code: data.error ?? 'Código incorrecto o caducado' });
        setLoading(false);
        return;
      }
      setStep('success');
    } catch {
      setErrors({ code: 'Error de conexión. Inténtalo de nuevo.' });
      setLoading(false);
    }
  }

  if (step === 'success') {
    return (
      <div className="cpwd">
        <MobilePageHeader title="Cambiar contraseña" navOpen={navOpen} setNavOpen={setNavOpen} />
        <div className="cpwd__body">
          <AppNav isOpen={navOpen} onClose={() => setNavOpen(false)} />
          <div className="cpwd__content">
            <header className="cpwd__header">
              <div className="cpwd__header-title">
                <KeyRound size={22} strokeWidth={1.5} className="cpwd__header-icon" />
                <h1>Cambiar contraseña</h1>
              </div>
            </header>
            <div className="cpwd__scroll">
              <div className="cpwd__inner">
                <div className="cpwd__success">
                  <div className="cpwd__success-circle">
                    <CheckCircle2 size={40} strokeWidth={1.5} />
                  </div>
                  <h2 className="cpwd__success-title">¡Contraseña actualizada!</h2>
                  <p className="cpwd__success-desc">
                    Tu contraseña ha sido cambiada con éxito.<br />
                    Ya puedes usarla la próxima vez que inicies sesión.
                  </p>
                  <button className="cpwd__submit" onClick={() => navigate('/account')}>
                    Volver a Mi Cuenta
                  </button>
                </div>
              </div>
              <Footer />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cpwd">
      <MobilePageHeader title="Cambiar contraseña" navOpen={navOpen} setNavOpen={setNavOpen} />
      <div className="cpwd__body">
        <AppNav isOpen={navOpen} onClose={() => setNavOpen(false)} />

        <div className="cpwd__content">
          <header className="cpwd__header">
            <button className="cpwd__back" onClick={() => navigate('/account')} aria-label="Volver">
              <ArrowLeft size={18} strokeWidth={2} />
            </button>
            <div className="cpwd__header-title">
              <KeyRound size={22} strokeWidth={1.5} className="cpwd__header-icon" />
              <h1>Cambiar contraseña</h1>
            </div>
          </header>

          <div className="cpwd__scroll">
            <div className="cpwd__inner">

              {/* ── Info banner ── */}
              <div className="cpwd__banner">
                <div className="cpwd__banner-icon">
                  <Mail size={18} strokeWidth={1.5} />
                </div>
                <p className="cpwd__banner-text">
                  Hemos enviado un código de 6 dígitos a tu correo electrónico. Introdúcelo aquí junto con tu nueva contraseña.
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="cpwd__form">

                {/* ── Sección: código ── */}
                <section className="cpwd__section">
                  <div className="cpwd__section-header">
                    <span className="cpwd__section-num">1</span>
                    <h2 className="cpwd__section-title">Código de verificación</h2>
                  </div>

                  <div className="cpwd__otp-row">
                    {digits.map((d, i) => (
                      <input
                        key={i}
                        ref={el => (digitRefs.current[i] = el)}
                        className={`cpwd__otp-box${errors.code ? ' cpwd__otp-box--error' : ''}${d ? ' cpwd__otp-box--filled' : ''}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={d}
                        onChange={e => handleDigit(i, e.target.value)}
                        onKeyDown={e => handleDigitKey(i, e)}
                        onPaste={handlePaste}
                        autoComplete={i === 0 ? 'one-time-code' : 'off'}
                        aria-label={`Dígito ${i + 1}`}
                      />
                    ))}
                  </div>
                  {errors.code && (
                    <p className="cpwd__field-error">
                      <AlertCircle size={13} strokeWidth={2} />{errors.code}
                    </p>
                  )}
                  {codeComplete && !errors.code && (
                    <p className="cpwd__field-ok">
                      <CheckCircle2 size={13} strokeWidth={2} />Código introducido
                    </p>
                  )}
                </section>

                {/* ── Sección: nueva contraseña ── */}
                <section className="cpwd__section">
                  <div className="cpwd__section-header">
                    <span className="cpwd__section-num">2</span>
                    <h2 className="cpwd__section-title">Nueva contraseña</h2>
                  </div>

                  {/* Campo nueva contraseña */}
                  <div className="cpwd__field">
                    <label className="cpwd__label" htmlFor="cpwd-new">Nueva contraseña</label>
                    <div className={`cpwd__input-wrap${errors.newPwd ? ' cpwd__input-wrap--error' : ''}`}>
                      <input
                        id="cpwd-new"
                        type={showNew ? 'text' : 'password'}
                        value={newPwd}
                        onChange={e => { setNewPwd(e.target.value); setErrors(er => ({ ...er, newPwd: '' })); }}
                        placeholder="Mínimo 8 caracteres"
                        autoComplete="new-password"
                        className="cpwd__input"
                      />
                      <button
                        type="button"
                        className="cpwd__eye"
                        onClick={() => setShowNew(v => !v)}
                        aria-label={showNew ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      >
                        {showNew ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
                      </button>
                    </div>

                    {/* Medidor de fortaleza */}
                    {newPwd && (
                      <div className="cpwd__strength">
                        <div className="cpwd__strength-bars">
                          {[1, 2, 3, 4].map(n => (
                            <div
                              key={n}
                              className={`cpwd__strength-bar${strength >= n ? ' cpwd__strength-bar--on' : ''}`}
                              style={strength >= n ? { backgroundColor: STRENGTH_COLOR[strength] } : {}}
                            />
                          ))}
                        </div>
                        <span className="cpwd__strength-label" style={{ color: STRENGTH_COLOR[strength] }}>
                          {STRENGTH_LABEL[strength]}
                        </span>
                      </div>
                    )}

                    {/* Requisitos */}
                    {newPwd && (
                      <ul className="cpwd__reqs">
                        <li className={newPwd.length >= 8 ? 'cpwd__req--ok' : ''}>
                          <CheckCircle2 size={12} strokeWidth={2} />8 caracteres mínimo
                        </li>
                        <li className={/[A-Z]/.test(newPwd) ? 'cpwd__req--ok' : ''}>
                          <CheckCircle2 size={12} strokeWidth={2} />Una mayúscula
                        </li>
                        <li className={/[0-9]/.test(newPwd) ? 'cpwd__req--ok' : ''}>
                          <CheckCircle2 size={12} strokeWidth={2} />Un número
                        </li>
                        <li className={/[^A-Za-z0-9]/.test(newPwd) ? 'cpwd__req--ok' : ''}>
                          <CheckCircle2 size={12} strokeWidth={2} />Un símbolo
                        </li>
                      </ul>
                    )}

                    {errors.newPwd && (
                      <p className="cpwd__field-error">
                        <AlertCircle size={13} strokeWidth={2} />{errors.newPwd}
                      </p>
                    )}
                  </div>

                  {/* Campo repetir contraseña */}
                  <div className="cpwd__field">
                    <label className="cpwd__label" htmlFor="cpwd-confirm">Repetir contraseña</label>
                    <div className={`cpwd__input-wrap${errors.confirmPwd ? ' cpwd__input-wrap--error' : ''}${pwdMatch ? ' cpwd__input-wrap--ok' : ''}`}>
                      <input
                        id="cpwd-confirm"
                        type={showConfirm ? 'text' : 'password'}
                        value={confirmPwd}
                        onChange={e => { setConfirmPwd(e.target.value); setErrors(er => ({ ...er, confirmPwd: '' })); }}
                        placeholder="Repite tu nueva contraseña"
                        autoComplete="new-password"
                        className="cpwd__input"
                      />
                      <button
                        type="button"
                        className="cpwd__eye"
                        onClick={() => setShowConfirm(v => !v)}
                        aria-label={showConfirm ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      >
                        {showConfirm ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
                      </button>
                    </div>
                    {pwdMatch && (
                      <p className="cpwd__field-ok">
                        <CheckCircle2 size={13} strokeWidth={2} />Las contraseñas coinciden
                      </p>
                    )}
                    {errors.confirmPwd && (
                      <p className="cpwd__field-error">
                        <AlertCircle size={13} strokeWidth={2} />{errors.confirmPwd}
                      </p>
                    )}
                  </div>
                </section>

                {/* ── Botón submit ── */}
                <button type="submit" className="cpwd__submit" disabled={loading}>
                  {loading
                    ? <span className="cpwd__spinner" />
                    : <KeyRound size={16} strokeWidth={2} />}
                  {loading ? 'Actualizando…' : 'Actualizar contraseña'}
                </button>

              </form>
            </div>
            <Footer />
          </div>
        </div>
      </div>
    </div>
  );
}
