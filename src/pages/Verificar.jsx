import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CampoCodigo, MarcoAcceso } from '../components/Acceso';
import { auth } from '../lib/api';
import { useSesion } from '../lib/sesion';

/** Código del correo: verificar la cuenta nueva (modo "email") o el segundo paso del login (modo "2fa"). */
export default function Verificar({ modo = 'email' }) {
  const { guardar } = useSesion();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = params.get('email') ?? '';
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [cargando, setCargando] = useState(false);
  const enviado = useRef(false);
  const es2fa = modo === '2fa';

  // Si viene de un login sin verificar, se le manda un código nuevo
  useEffect(() => {
    if (!es2fa && params.get('reenviar') && email && !enviado.current) {
      enviado.current = true;
      auth.reenviar(email).then(() => setInfo('Tu cuenta aún no estaba verificada. Te hemos enviado un código nuevo.')).catch(() => {});
    }
  }, [es2fa, params, email]);

  async function comprobar(c) {
    setError('');
    setCargando(true);
    try {
      const r = es2fa ? await auth.verificar2fa(email, c) : await auth.verificar(email, c);
      guardar(r);
      navigate('/despensa', { replace: true });
    } catch (err) {
      // La cuenta ya estaba verificada: lo que toca es entrar con la contraseña
      if (!es2fa && /ya está verificada/i.test(err.message)) {
        navigate(`/entrar?email=${encodeURIComponent(email)}`, { replace: true });
        return;
      }
      setError(err.message);
      setCodigo('');
      setCargando(false);
    }
  }

  function cambiar(c) {
    setCodigo(c);
    if (c.length === 6 && !cargando) comprobar(c);
  }

  async function reenviar() {
    setError('');
    try {
      await auth.reenviar(email);
      setInfo('Código reenviado. Revisa también la carpeta de spam.');
    } catch (err) { setError(err.message); }
  }

  if (!email) {
    return (
      <MarcoAcceso titulo="Falta el correo" pie={<Link to="/entrar">Volver a entrar</Link>}>
        <p className="acceso__subtitulo">Abre el enlace desde la pantalla de registro o de acceso.</p>
      </MarcoAcceso>
    );
  }

  return (
    <MarcoAcceso
      titulo={es2fa ? 'Confirma que eres tú' : 'Revisa tu correo'}
      subtitulo={<>Hemos enviado un código de 6 dígitos a <strong>{email}</strong>. Caduca en 10 minutos.<br />Si no lo ves, mira en Notificaciones o en Spam.</>}
      pie={es2fa
        ? <Link to="/entrar">Volver a entrar</Link>
        : <>¿No te ha llegado? <button type="button" className="enlace" onClick={reenviar}>Enviar otro</button></>}
    >
      <form onSubmit={(e) => { e.preventDefault(); if (codigo.length === 6) comprobar(codigo); }}>
        <CampoCodigo valor={codigo} onCambio={cambiar} deshabilitado={cargando} />
        {info && <p className="hint" style={{ marginTop: 12 }}>{info}</p>}
        {error && <p className="error-text" role="alert" style={{ marginTop: 12 }}>{error}</p>}
        <button type="submit" className="btn btn--primary btn--block btn--lg" style={{ marginTop: 20 }} disabled={cargando || codigo.length < 6}>
          {cargando ? <span className="spinner" /> : 'Confirmar'}
        </button>
      </form>
    </MarcoAcceso>
  );
}
