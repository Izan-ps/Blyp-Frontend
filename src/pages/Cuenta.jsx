import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cabecera } from '../components/Marco';
import { useAvisos } from '../components/Avisos';
import { cuenta, pro } from '../lib/api';
import { useSesion } from '../lib/sesion';
import Casa from '../components/Casa';
import { fuerzaPassword } from '../lib/formato';
import { reducirFoto } from '../lib/foto';
import { Avatar } from '../components/Avatar';
import { Camera, CreditCard, Download, LogOut, ShieldCheck, Trash2 } from 'lucide-react';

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

/** Foto de perfil: se toca encima (o en «Añadir foto») para elegir una del móvil o hacerla con la cámara. */
function FotoPerfil({ nombre, foto, onCambio }) {
  const avisar = useAvisos();
  const entrada = useRef(null);
  const [ocupado, setOcupado] = useState(false);

  async function elegir(e) {
    const archivo = e.target.files?.[0];
    e.target.value = '';
    if (!archivo) return;
    setOcupado(true);
    try {
      const url = await reducirFoto(archivo);
      await cuenta.cambiarFoto(url);
      onCambio(url);
      avisar('Foto de perfil actualizada');
    } catch (err) {
      avisar(err.message, { tipo: 'error' });
    } finally {
      setOcupado(false);
    }
  }

  async function quitar() {
    setOcupado(true);
    try {
      await cuenta.quitarFoto();
      onCambio(null);
      avisar('Foto quitada');
    } catch (err) {
      avisar(err.message, { tipo: 'error' });
    } finally {
      setOcupado(false);
    }
  }

  return (
    <div className="perfil__foto">
      <button type="button" className="perfil__avatar" onClick={() => entrada.current?.click()} disabled={ocupado}
        aria-label={foto ? 'Cambiar foto de perfil' : 'Añadir foto de perfil'}>
        <Avatar nombre={nombre} foto={foto} className="avatar--grande" />
        <span className="perfil__camara" aria-hidden="true">{ocupado ? <span className="spinner" /> : <Camera />}</span>
      </button>
      <input ref={entrada} type="file" accept="image/*" hidden onChange={elegir} />
      <div className="perfil__acciones">
        <button type="button" className="enlace" onClick={() => entrada.current?.click()} disabled={ocupado}>
          {foto ? 'Cambiar foto' : 'Añadir foto'}
        </button>
        {foto && <button type="button" className="enlace enlace--suave" onClick={quitar} disabled={ocupado}>Quitar</button>}
      </div>
    </div>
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

  const esPro = perfil?.isPro ?? sesion?.isPro;
  const foto = perfil ? perfil.foto : sesion?.foto;

  return (
    <>
      <Cabecera titulo="Cuenta" />
      <div className="ajustes">
        <section className="perfil" aria-label="Tu perfil">
          <FotoPerfil nombre={perfil?.nombre ?? sesion?.nombre} foto={foto}
            onCambio={(f) => { setPerfil((p) => (p ? { ...p, foto: f } : p)); refrescar().catch(() => {}); }} />
          <div className="perfil__datos">
            <h2>{perfil?.nombre ?? sesion?.nombre}</h2>
            <p>{perfil?.email ?? sesion?.email}</p>
            <p className="perfil__extra">
              {esPro ? <span className="marca-pro marca-pro--activa">Pro</span> : <span className="marca-pro">Plan gratis</span>}
              {perfil?.joinDate && <span>En Blyp desde {fechaLarga.format(new Date(perfil.joinDate))}</span>}
            </p>
          </div>
        </section>

        <nav className="ajustes__indice" aria-label="Secciones de la cuenta">
          <a href="#plan">Plan</a>
          <a href="#seguridad">Seguridad</a>
          <a href="#casa">Tu casa</a>
          <a href="#datos">Tus datos</a>
          <a href="#sesion">Sesión</a>
        </nav>

        <section className="ajuste" id="plan">
          <div className="ajuste__titulo"><h2><CreditCard aria-hidden="true" /> Plan</h2><p>Se paga con Stripe.</p></div>
          <div className="ajuste__cuerpo">
            <div className="dato-fila">
              <span>Plan actual</span>
              <span>{esPro ? <>Pro <span className="marca-pro marca-pro--activa">Activo</span></> : 'Gratis'}</span>
            </div>
            {esPro ? (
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

        <section className="ajuste" id="seguridad">
          <div className="ajuste__titulo"><h2><ShieldCheck aria-hidden="true" /> Seguridad</h2><p>Contraseña y acceso.</p></div>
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

        <div id="casa" className="ajustes__ancla"><Casa /></div>

        <section className="ajuste" id="datos">
          <div className="ajuste__titulo"><h2><Download aria-hidden="true" /> Tus datos</h2><p>Descarga en un archivo todo lo que Blyp guarda de ti: perfil, despensa, lista de la compra y movimientos del último año.</p></div>
          <div className="ajuste__cuerpo">
            <div><button type="button" className="btn btn--secondary" onClick={descargarDatos} disabled={descargando}>
              {descargando ? <span className="spinner" /> : 'Descargar mis datos'}
            </button></div>
          </div>
        </section>

        <section className="ajuste" id="sesion">
          <div className="ajuste__titulo"><h2><LogOut aria-hidden="true" /> Sesión</h2><p>Sales de Blyp en este dispositivo. Tus datos se quedan guardados.</p></div>
          <div className="ajuste__cuerpo">
            <div><button type="button" className="btn btn--secondary" onClick={salir}>Cerrar sesión</button></div>
          </div>
        </section>

        <section className="ajuste ajuste--peligro">
          <div className="ajuste__titulo"><h2><Trash2 aria-hidden="true" /> Eliminar cuenta</h2><p>Se borran tu despensa, tu lista y todo el historial. No se puede deshacer. Si tienes Pro, la suscripción se cancela a la vez.</p></div>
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
