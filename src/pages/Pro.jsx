import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Minus } from 'lucide-react';
import { Cabecera } from '../components/Marco';
import { pro } from '../lib/api';
import { useSesion } from '../lib/sesion';

const PRECIO_POR_DEFECTO = '2,99 €/mes';

/** Comparativa y paso a Stripe Checkout. También recibe la vuelta del pago (?ok=1). */
export default function Pro() {
  const { sesion, refrescar } = useSesion();
  const [params, setParams] = useSearchParams();
  const vueltaDelPago = params.get('ok') === '1';
  const [planes, setPlanes] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [confirmando, setConfirmando] = useState(vueltaDelPago && !sesion?.isPro);
  const intentos = useRef(0);

  useEffect(() => { pro.planes().then(setPlanes).catch(() => {}); }, []);

  // Stripe avisa al backend por webhook; puede tardar unos segundos en reflejarse
  useEffect(() => {
    if (!vueltaDelPago || sesion?.isPro) return;
    const t = setInterval(async () => {
      intentos.current += 1;
      try {
        const s = await refrescar();
        if (s?.isPro || intentos.current >= 12) {
          clearInterval(t);
          setConfirmando(false);
        }
      } catch {
        clearInterval(t);
        setConfirmando(false);
      }
    }, 2000);
    return () => clearInterval(t);
  }, [vueltaDelPago, sesion?.isPro, refrescar]);

  async function pagar() {
    setCargando(true);
    setError('');
    try {
      const { url } = await pro.pagar();
      window.location.assign(url);
    } catch (e) {
      setError(e.message);
      setCargando(false);
    }
  }

  const precio = planes?.pro?.precio || PRECIO_POR_DEFECTO;
  const ticketsGratis = planes?.user?.ticketsMes ?? 4;
  const ticketsPro = planes?.pro?.ticketsMes ?? 20;
  const dictadosGratis = planes?.user?.dictadosAnio ?? 2;
  const dictadosPro = planes?.pro?.dictadosAnio ?? 12;

  if (sesion?.isPro) {
    return (
      <>
        <Cabecera titulo="Blyp Pro" descripcion={vueltaDelPago ? '¡Listo! Ya tienes Pro.' : 'Tu plan está activo.'} />
        <div className="pro-activo">
          <p>Tienes acceso a todo:</p>
          <div className="pro-activo__accesos">
            <Link to="/gastos" className="opcion"><span><strong>Gastos</strong><small>Lo que gastas en comida, por mes, tienda y categoría.</small></span></Link>
            <Link to="/recetas" className="opcion"><span><strong>Recetas</strong><small>Ideas para cocinar con lo que tienes en casa.</small></span></Link>
            <Link to="/despensa" className="opcion"><span><strong>{ticketsPro} tickets al mes y {dictadosPro} dictados al año</strong><small>Lee tus tickets o dicta lo que tienes en casa desde la despensa.</small></span></Link>
          </div>
          <p className="hint">Puedes gestionar o cancelar la suscripción desde <Link to="/cuenta">Cuenta</Link>.</p>
          {vueltaDelPago && <button type="button" className="btn btn--ghost btn--sm" onClick={() => setParams({})}>Cerrar este aviso</button>}
        </div>
      </>
    );
  }

  return (
    <>
      <Cabecera titulo="Blyp Pro" descripcion="Para quien quiere saber también cuánto gasta y qué cocinar." />

      {confirmando && (
        <div className="explicacion" style={{ marginTop: 0, marginBottom: 20, display: 'flex', gap: 10, alignItems: 'center' }}>
          <span className="spinner" /> Estamos confirmando el pago con Stripe. Tarda unos segundos.
        </div>
      )}
      {vueltaDelPago && !confirmando && !sesion?.isPro && (
        <div className="explicacion" style={{ marginTop: 0, marginBottom: 20 }}>
          Aún no nos ha llegado la confirmación del pago. Si has pagado, recarga en un minuto o escríbenos a hola@appblyp.com.
        </div>
      )}

      <div className="planes">
        <section className="plan">
          <h2 className="plan__nombre">Gratis</h2>
          <p className="plan__precio"><strong>0 €</strong></p>
          <p className="plan__desc">Todo lo necesario para llevar la despensa y la compra.</p>
          <div className="plan__actual">Tu plan actual</div>
        </section>
        <section className="plan plan--pro">
          <h2 className="plan__nombre">Pro</h2>
          <p className="plan__precio"><strong>{precio.split('/')[0]}</strong>{precio.includes('/') && <span>/{precio.split('/')[1]}</span>}</p>
          <p className="plan__desc">Gastos, recetas con IA y más tickets. Cancelas cuando quieras.</p>
          <button type="button" className="btn btn--primary btn--block btn--lg" onClick={pagar} disabled={cargando}>
            {cargando ? <span className="spinner" /> : 'Pasar a Pro'}
          </button>
          {error && <p className="error-text" style={{ marginTop: 10 }}>{error}</p>}
          <p className="hint" style={{ marginTop: 10 }}>
            Pago seguro con Stripe. Se renueva cada mes. Pro empieza al momento; tienes 14 días para desistir
            (ver <Link to="/terminos">términos</Link>).
          </p>
        </section>
      </div>

      <table className="comparativa">
        <thead>
          <tr><th scope="col">Qué incluye</th><th scope="col">Gratis</th><th scope="col">Pro</th></tr>
        </thead>
        <tbody>
          {[
            ['Despensa, entradas y salidas', true, true],
            ['Lista de la compra automática y manual', true, true],
            ['Escáner de códigos de barras', true, true],
            ['Historial de movimientos', true, true],
            ['Tickets leídos con IA al mes', String(ticketsGratis), String(ticketsPro)],
            ['Dictados de la despensa al año', String(dictadosGratis), String(dictadosPro)],
            ['Gastos por mes, tienda y categoría', false, true],
            ['Recetas con lo que tienes en casa', false, true],
          ].map(([texto, g, p]) => (
            <tr key={texto}>
              <th scope="row">{texto}</th>
              {[g, p].map((v, i) => (
                <td key={i}>
                  {typeof v === 'string' ? <strong className="num">{v}</strong>
                    : v ? <Check className="si" aria-label="Sí" /> : <Minus className="no" aria-label="No" />}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
