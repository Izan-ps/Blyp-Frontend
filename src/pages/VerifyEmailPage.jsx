import { useState, useRef, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Mail, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './auth.css';

const CODE_LENGTH = 6;

export default function VerifyEmailPage() {
  const { verificarEmail, reenviarCodigo } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // El email llega como query param (?email=...) desde RegisterPage para mostrarlo en la UI.
  // No se guarda sesión hasta que el código sea correcto (verificarEmail en AuthContext).
  const email = searchParams.get('email') ?? '';

  const [digits,   setDigits]   = useState(Array(CODE_LENGTH).fill(''));
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const [resent,   setResent]   = useState(false);
  const [resending, setResending] = useState(false);
  const digitRefs = useRef([]);

  function handleDigit(i, raw) {
    const v = raw.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[i] = v;
    setDigits(next);
    setError('');
    if (v && i < CODE_LENGTH - 1) digitRefs.current[i + 1]?.focus();
  }

  function handleKey(i, e) {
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
    digitRefs.current[Math.min(pasted.length, CODE_LENGTH - 1)]?.focus();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const codigo = digits.join('');
    if (codigo.length < CODE_LENGTH) { setError('Introduce los 6 dígitos del código'); return; }
    setLoading(true);
    setError('');
    try {
      await verificarEmail(email, codigo);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  async function handleReenviar() {
    setResending(true);
    setResent(false);
    try {
      await reenviarCodigo(email);
      setResent(true);
      setDigits(Array(CODE_LENGTH).fill(''));
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setResending(false);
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
          <h1 className="auth-heading__title">Verifica tu cuenta</h1>
          <p className="auth-heading__sub">
            Hemos enviado un código de 6 dígitos a <strong>{email}</strong>. Introdúcelo aquí para activar tu cuenta.
          </p>
        </div>

        <div className="auth-verify-icon">
          <Mail size={40} strokeWidth={1.5} />
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-otp-row">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={el => (digitRefs.current[i] = el)}
                className={`auth-otp-box${error ? ' auth-otp-box--error' : ''}${d ? ' auth-otp-box--filled' : ''}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={d}
                onChange={e => handleDigit(i, e.target.value)}
                onKeyDown={e => handleKey(i, e)}
                onPaste={handlePaste}
                autoComplete={i === 0 ? 'one-time-code' : 'off'}
                autoFocus={i === 0}
                aria-label={`Dígito ${i + 1}`}
              />
            ))}
          </div>

          {error && (
            <p className="auth-error" role="alert">
              <AlertCircle size={13} strokeWidth={2} />{error}
            </p>
          )}

          {resent && (
            <p className="auth-ok" role="status">
              <CheckCircle2 size={13} strokeWidth={2} />Código reenviado. Revisa tu correo.
            </p>
          )}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? 'Verificando…' : 'Verificar cuenta'}
          </button>
        </form>

        <p className="auth-switch">
          ¿No has recibido el código?{' '}
          <button
            className="auth-link-btn"
            onClick={handleReenviar}
            disabled={resending}
          >
            {resending ? 'Reenviando…' : 'Reenviar'}
          </button>
        </p>

      </div>
    </div>
  );
}
