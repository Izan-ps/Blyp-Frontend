import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cabecera } from '../components/Marco';
import { useAvisos } from '../components/Avisos';
import { cuenta, pro } from '../lib/api';
import { useSesion } from '../lib/sesion';
import Casa from '../components/Casa';
import { fuerzaPassword } from '../lib/formato';

const fechaLarga = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
const NIVELES = ['', 'Muy débil', 'Débil', 'Aceptable', 'Segura'];

function CambiarPassword() {
  const avisar = useAvisos();
  const [fase, setFase] = useState('inicio'); // inicio | codigo
  const [codigo, setCodigo] = useState('');
  const [nueva, setNueva] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const fuerza = fuerzaPassword(nueva);

  async function pedir() {
    setCargando(true);
    setError('');
    try {
      await cuenta.pedirCodigoPassword();
      setFase('codigo');
    } catch (e) { setError(e.message); } finally { setCargando(false); }
  }

  async function cambiar(e) {
    e.preventDefault();
    if (fuerza < 4) { setError('Usa al menos 8 caracteres con una mayúscula, un número y un símbolo.'); return; }
    setCargando(true);
    setError('');
    try {
      await cuenta.cambiarPassword(codigo.trim(), nueva);
      avisar('Contraseña cambiada');
      setFase('inicio'); setCodigo(''); setNueva('');
    } catch (e) { setError(e.message); } finally { setCargando(false); }
  }

  if (fase === 'inicio') {
    return (
      <div>
        <button type="button" className="btn btn--secondary" onClick={pedir} disabled={cargando}>
          {cargando ? <span className="spinner" /> : 'Cambiar contraseña'}
        </button>
        <p className="hint" style={{ marginTop: 8 }}>Te enviaremos un código al correo para confirmar que eres tú. Caduca en 10 minutos.</p>
        {error && <p className="error-text" style={{ marginTop: 8 }}>{error}</p>}
      </div>
    );
  }

  return (
    <form onSubmit={cambiar}>
      <div className="field">
        <label className="label" htmlFor="pw-codigo">Código del correo</label>
        <input id="pw-codigo" className="input num" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))} autoFocus aria-describedby="pw-codigo-ayuda" />
        <span id="pw-codigo-ayuda" className="hint">Si no lo ves, mira en Notificaciones o en Spam.</span>
      </div>
      <div className="field">
        <label className="label" htmlFor="pw-nueva">Contraseña nueva</label>
        <input id="pw-nueva" className="input" type="password" autoComplete="new-password" maxLength={72} value={nueva} onChange={(e) => setNueva(e.target.value)} />
        {nueva && <span className="hint">{NIVELES[fuerza]}</span>}
      </div>
      {error && <p className="error-text" style={{ marginTop: 10 }}>{error}</p>}
      <div className="fila-botones" style={{ justifyContent: 'flex-start' }}>
        <button type="submit" className="btn btn--primary" disabled={cargando || codigo.length < 6 || !nueva}>
          {cargando ? <span className="spinner" /> : 'Guardar contraseña'}
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => { setFase('inicio'); setError(''); }}>Cancelar</button>
      </div>
    </form>
  );
}

export default function Cuenta() {
  const avisar = useAvisos();
  const { sesion, salir, refrescar } = useSesion();
  const [cancelar, setCancelar] = useState(false);
  const [cancelando, setCancelando] = useState(false);
  const [perfil, setPerfil] = useState(null);
  const [borrar, setBorrar] = useState(false);
  const [descargando, setDescargando] = useState(false);
  const [confirmacion, setConfirmacion] = useState('');
  const [borrando, setBorrando] = useState(false);

  useEffect(() => { cuenta.perfil().then(setPerfil).catch(() => {}); }, []);

  async function alternar2fa() {
    try {
      const r = await cuenta.alternar2fa();
      setPerfil((p) => ({ ...p, has2fa: r.has2fa }));
      avisar(r.has2fa ? 'Verificación en dos pasos activada' : 'Verificación en dos pasos desactivada');
    } catch (e) { avisar(e.message, { tipo: 'error' }); }
  }

  async function cancelarPro() {
    setCancelando(true);
    try {
      await pro.cancelar();
      await refrescar();
      setPerfil((p) => ({ ...p, isPro: false }));
      setCancelar(false);
      avisar('Suscripción cancelada. Tus datos siguen aquí.');
    } catch (e) {
      avisar(e.message, { tipo: 'error' });
    } finally {
      setCancelando(false);
    }
  }

  async function descargarDatos() {
    setDescargando(true);
    try {
      const datos = await cuenta.datos();
      const url = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `blyp-mis-datos-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      avisar(e.message, { tipo: 'error' });
    } finally {
      setDescargando(false);
    }
  }

  async function eliminar() {
    setBorrando(true);
    try {
      await cuenta.eliminar();
      salir();
    } catch (e) {
      avisar(e.message, { tipo: 'error' });
      setBorrando(false);
    }
  }

  return (
    <>
      <Cabecera titulo="Cuenta" />
      <div className="ajustes">
        <section className="ajuste">
          <div className="ajuste__titulo"><h2>Perfil</h2></div>
          <div className="ajuste__cuerpo">
            <div className="dato-fila"><span>Nombre</span><span>{perfil?.nombre ?? sesion?.nombre}</span></div>
            <div className="dato-fila"><span>Correo</span><span>{perfil?.email ?? sesion?.email}</span></div>
            {perfil?.joinDate && <div className="dato-fila"><span>En Blyp desde</span><span>{fechaLarga.format(new Date(perfil.joinDate))}</span></div>}
          </div>
        </section>

        <section className="ajuste">
          <div className="ajuste__titulo"><h2>Plan</h2><p>Se paga con Stripe.</p></div>
          <div className="ajuste__cuerpo">
            <div className="dato-fila">
              <span>Plan actual</span>
              <span>{(perfil?.isPro ?? sesion?.isPro) ? <>Pro <span className="marca-pro marca-pro--activa">Activo</span></> : 'Gratis'}</span>
            </div>
            {(perfil?.isPro ?? sesion?.isPro) ? (
              !cancelar ? (
                <div><button type="button" className="btn btn--secondary" onClick={() => setCancelar(true)}>Cancelar suscripción</button></div>
              ) : (
                <div>
                  <p className="explicacion" style={{ marginTop: 0 }}>Perderás Gastos, Recetas y los tickets extra. Tu despensa, tu lista y tu historial no se tocan.</p>
                  <div className="fila-botones" style={{ justifyContent: 'flex-start' }}>
                    <button type="button" className="btn btn--danger" onClick={cancelarPro} disabled={cancelando}>
                      {cancelando ? <span className="spinner" /> : 'Sí, cancelar Pro'}
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={() => setCancelar(false)}>Mantener Pro</button>
                  </div>
                </div>
              )
            ) : (
              <div><Link to="/pro" className="btn btn--primary">Ver Blyp Pro</Link></div>
            )}
          </div>
        </section>

        <section className="ajuste">
          <div className="ajuste__titulo"><h2>Seguridad</h2><p>Contraseña y acceso.</p></div>
          <div className="ajuste__cuerpo">
            <CambiarPassword />
            <label className="switch-fila">
              <span>
                Verificación en dos pasos
                <span className="hint" style={{ display: 'block' }}>Al entrar te pediremos un código que llega a tu correo.</span>
              </span>
              <input type="checkbox" className="switch" checked={!!perfil?.has2fa} disabled={!perfil} onChange={alternar2fa} />
            </label>
          </div>
        </section>

        <Casa />

        <section className="ajuste">
          <div className="ajuste__titulo"><h2>Tus datos</h2><p>Descarga en un archivo todo lo que Blyp guarda de ti: perfil, despensa, lista de la compra y movimientos del último año.</p></div>
          <div className="ajuste__cuerpo">
            <div><button type="button" className="btn btn--secondary" onClick={descargarDatos} disabled={descargando}>
              {descargando ? <span className="spinner" /> : 'Descargar mis datos'}
            </button></div>
          </div>
        </section>

        <section className="ajuste">
          <div className="ajuste__titulo"><h2>Sesión</h2></div>
          <div className="ajuste__cuerpo">
            <div><button type="button" className="btn btn--secondary" onClick={salir}>Cerrar sesión</button></div>
          </div>
        </section>

        <section className="ajuste">
          <div className="ajuste__titulo"><h2>Eliminar cuenta</h2><p>Se borran tu despensa, tu lista y todo el historial. No se puede deshacer. Si tienes Pro, la suscripción se cancela a la vez.</p></div>
          <div className="ajuste__cuerpo">
            {!borrar ? (
              <div><button type="button" className="btn btn--danger" onClick={() => setBorrar(true)}>Eliminar mi cuenta</button></div>
            ) : (
              <div>
                <div className="field">
                  <label className="label" htmlFor="confirmar-borrado">Escribe <strong>ELIMINAR</strong> para confirmar</label>
                  <input id="confirmar-borrado" className="input" value={confirmacion} onChange={(e) => setConfirmacion(e.target.value)} autoComplete="off" autoFocus />
                </div>
                <div className="fila-botones" style={{ justifyContent: 'flex-start' }}>
                  <button type="button" className="btn btn--danger" disabled={confirmacion !== 'ELIMINAR' || borrando} onClick={eliminar}>
                    {borrando ? <span className="spinner" /> : 'Eliminar definitivamente'}
                  </button>
                  <button type="button" className="btn btn--ghost" onClick={() => { setBorrar(false); setConfirmacion(''); }}>Cancelar</button>
                </div>
              </div>
            )}
          </div>
        </section>

        <p className="hint" style={{ paddingTop: 16, borderTop: '1px solid var(--line)' }}>
          <Link to="/privacidad">Privacidad</Link> · <Link to="/terminos">Términos</Link> · <Link to="/cookies">Cookies</Link>
        </p>
      </div>
    </>
  );
}
