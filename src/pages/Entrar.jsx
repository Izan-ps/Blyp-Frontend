import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { MarcoAcceso } from '../components/Acceso';
import { auth } from '../lib/api';
import { useSesion } from '../lib/sesion';

export default function Entrar() {
  const { guardar } = useSesion();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // Viene relleno si llega desde «tu cuenta ya está verificada»
  const [email, setEmail] = useState(() => params.get('email') ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      const r = await auth.login(email.trim(), password);
      if (r.pendiente2fa) {
        navigate(`/verificar-2fa?email=${encodeURIComponent(r.email)}`);
        return;
      }
      guardar(r);
      navigate('/despensa', { replace: true });
    } catch (err) {
      if (err.estado === 403 && /verificad/i.test(err.message)) {
        navigate(`/verificar?email=${encodeURIComponent(email.trim())}&reenviar=1`);
        return;
      }
      setError(err.message);
      setCargando(false);
    }
  }

  return (
    <MarcoAcceso
      titulo="Entrar"
      subtitulo="Tu despensa y tu lista, donde las dejaste."
      pie={<>¿Aún no tienes cuenta? <Link to="/registro">Crear una</Link></>}
    >
      <form onSubmit={enviar} noValidate>
        <div className="field">
          <label className="label" htmlFor="email">Correo electrónico</label>
          <input id="email" className="input" type="email" autoComplete="email" maxLength={254} required value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
        </div>
        <div className="field">
          <label className="label" htmlFor="password">Contraseña</label>
          <input id="password" className="input" type="password" autoComplete="current-password" maxLength={128} required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p className="error-text" role="alert" style={{ marginTop: 12 }}>{error}</p>}
        <button type="submit" className="btn btn--primary btn--block btn--lg" style={{ marginTop: 20 }} disabled={cargando || !email || !password}>
          {cargando ? <span className="spinner" /> : 'Entrar'}
        </button>
      </form>
    </MarcoAcceso>
  );
}
