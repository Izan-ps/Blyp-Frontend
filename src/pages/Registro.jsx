import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MarcoAcceso } from '../components/Acceso';
import { auth } from '../lib/api';
import { fuerzaPassword } from '../lib/formato';

const REQUISITOS = [
  [(p) => p.length >= 8, '8 caracteres'],
  [(p) => /[A-Z]/.test(p), 'una mayúscula'],
  [(p) => /[0-9]/.test(p), 'un número'],
  [(p) => /[^A-Za-z0-9]/.test(p), 'un símbolo'],
];

export default function Registro() {
  const navigate = useNavigate();
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acepto, setAcepto] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const segura = fuerzaPassword(password) === 4;

  async function enviar(e) {
    e.preventDefault();
    if (nombre.trim().length < 2) { setError('El nombre debe tener al menos 2 letras.'); return; }
    if (!segura) { setError('La contraseña aún no cumple los requisitos.'); return; }
    setError('');
    setCargando(true);
    try {
      await auth.registro(nombre.trim(), email.trim(), password);
      navigate(`/verificar?email=${encodeURIComponent(email.trim())}`);
    } catch (err) {
      setError(err.message);
      setCargando(false);
    }
  }

  return (
    <MarcoAcceso
      titulo="Crear cuenta"
      subtitulo="Gratis. Solo necesitas un correo."
      pie={<>¿Ya tienes cuenta? <Link to="/entrar">Entrar</Link></>}
    >
      <form onSubmit={enviar} noValidate>
        <div className="field">
          <label className="label" htmlFor="nombre">Nombre</label>
          <input id="nombre" className="input" autoComplete="given-name" maxLength={50} value={nombre} onChange={(e) => setNombre(e.target.value)} autoFocus />
        </div>
        <div className="field">
          <label className="label" htmlFor="email">Correo electrónico</label>
          <input id="email" className="input" type="email" autoComplete="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="field">
          <label className="label" htmlFor="password">Contraseña</label>
          <input id="password" className="input" type="password" autoComplete="new-password" maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="requisitos" />
          <ul id="requisitos" className="requisitos">
            {REQUISITOS.map(([ok, texto]) => (
              <li key={texto} className={password && ok(password) ? 'is-ok' : ''}>{texto}</li>
            ))}
          </ul>
        </div>
        <label className="acepto">
          <input type="checkbox" className="check" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} />
          <span>Acepto los <Link to="/terminos" target="_blank">términos</Link> y la <Link to="/privacidad" target="_blank">política de privacidad</Link>.</span>
        </label>
        {error && <p className="error-text" role="alert" style={{ marginTop: 12 }}>{error}</p>}
        <button type="submit" className="btn btn--primary btn--block btn--lg" style={{ marginTop: 20 }} disabled={cargando || !acepto || !email || !password || !nombre}>
          {cargando ? <span className="spinner" /> : 'Crear cuenta'}
        </button>
      </form>
    </MarcoAcceso>
  );
}
